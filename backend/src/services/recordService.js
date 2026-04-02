const { Record } = require('../models/Record');


const buildRecordFilter = ({ type, category, startDate, endDate }) => {
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  return filter;
};


const getRecords = async ({ page = 1, limit = 10, type, category, startDate, endDate }) => {
  const filter = buildRecordFilter({ type, category, startDate, endDate });
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Record.countDocuments(filter),
  ]);

  return {
    records,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};


const createRecord = async (data, userId) => {
  return Record.create({ ...data, createdBy: userId });
};


const updateRecord = async (recordId, data) => {
  const record = await Record.findByIdAndUpdate(recordId, data, {
    new: true,
    runValidators: true,
  });
  if (!record) {
    const error = new Error('Record not found');
    error.statusCode = 404;
    throw error;
  }
  return record;
};


const deleteRecord = async (recordId) => {
 
  const result = await Record.findByIdAndUpdate(recordId, { isDeleted: true });
  if (!result) {
    const error = new Error('Record not found');
    error.statusCode = 404;
    throw error;
  }
};

module.exports = { getRecords, createRecord, updateRecord, deleteRecord };
