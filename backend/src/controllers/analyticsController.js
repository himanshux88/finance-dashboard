const analyticsService = require('../services/analyticsService');
const { sendSuccess } = require('../utils/apiResponse');


const getSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getSummary();
    return sendSuccess(res, summary, 'Summary fetched');
  } catch (error) {
    next(error);
  }
};


const getCategoryBreakdown = async (req, res, next) => {
  try {
    const categories = await analyticsService.getCategoryBreakdown();
    return sendSuccess(res, { categories }, 'Category breakdown fetched');
  } catch (error) {
    next(error);
  }
};


const getMonthlyTrends = async (req, res, next) => {
  try {
    const trends = await analyticsService.getMonthlyTrends();
    return sendSuccess(res, { trends }, 'Monthly trends fetched');
  } catch (error) {
    next(error);
  }
};


const getRecentTransactions = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const transactions = await analyticsService.getRecentTransactions(limit);
    return sendSuccess(res, { transactions }, 'Recent transactions fetched');
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentTransactions };
