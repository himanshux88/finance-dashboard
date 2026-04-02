const recordService = require('../services/recordService');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');
const logger = require('../utils/logger');


const getRecords = async (req, res, next) => {
  try {
    const { page, limit, type, category, startDate, endDate } = req.query;
    const { records, pagination } = await recordService.getRecords({
      page, limit, type, category, startDate, endDate,
    });
    return sendPaginated(res, records, pagination, 'Records fetched');
  } catch (error) {
    next(error);
  }
};


const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user._id);
    logger.info(`Record created by ${req.user.email}: ${record.type} $${record.amount}`);
    return sendSuccess(res, { record }, 'Record created', 201);
  } catch (error) {
    next(error);
  }
};


const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(req.params.id, req.body);
    logger.info(`Record ${req.params.id} updated by ${req.user.email}`);
    return sendSuccess(res, { record }, 'Record updated');
  } catch (error) {
    next(error);
  }
};


const deleteRecord = async (req, res, next) => {
  try {
    await recordService.deleteRecord(req.params.id);
    logger.info(`Record ${req.params.id} deleted by ${req.user.email}`);
    return sendSuccess(res, {}, 'Record deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecords, createRecord, updateRecord, deleteRecord };
