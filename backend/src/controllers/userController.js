const userService = require('../services/userService');
const { sendSuccess, sendPaginated, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');


const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, role, status } = req.query;
    const { users, pagination } = await userService.getAllUsers({ page, limit, role, status });
    return sendPaginated(res, users, pagination, 'Users fetched');
  } catch (error) {
    next(error);
  }
};


const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return sendSuccess(res, { user }, 'User fetched');
  } catch (error) {
    next(error);
  }
};


const updateUserRole = async (req, res, next) => {
  try {
    const user = await userService.updateUserRole(req.params.id, req.body.role);
    logger.info(`Admin ${req.user.email} changed role of ${user.email} to ${user.role}`);
    return sendSuccess(res, { user }, 'User role updated');
  } catch (error) {
    next(error);
  }
};


const updateUserStatus = async (req, res, next) => {
  try {
    const user = await userService.updateUserStatus(req.params.id, req.body.status);
    logger.info(`Admin ${req.user.email} set status of ${user.email} to ${user.status}`);
    return sendSuccess(res, { user }, 'User status updated');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, updateUserStatus };
