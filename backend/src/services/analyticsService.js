const { Record } = require('../models/Record');


const getSummary = async () => {
  const pipeline = [
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ];

  const results = await Record.aggregate(pipeline);
  const summary = { totalIncome: 0, totalExpenses: 0 };

  results.forEach(({ _id, total }) => {
    if (_id === 'income') summary.totalIncome = total;
    if (_id === 'expense') summary.totalExpenses = total;
  });

  summary.netBalance = summary.totalIncome - summary.totalExpenses;
  return summary;
};


const getCategoryBreakdown = async () => {
  return Record.aggregate([
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: '$_id.category',
        breakdown: {
          $push: {
            type: '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
        categoryTotal: { $sum: '$total' },
      },
    },
    { $sort: { categoryTotal: -1 } },
  ]);
};


const getMonthlyTrends = async () => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  return Record.aggregate([
    {
      $match: {
        isDeleted: { $ne: true },
        date: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: { year: '$_id.year', month: '$_id.month' },
        entries: {
          $push: {
            type: '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        entries: 1,
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);
};


const getRecentTransactions = async (limit = 10) => {
  return Record.find({ isDeleted: { $ne: true } })
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .limit(limit)
    .lean();
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentTransactions };
