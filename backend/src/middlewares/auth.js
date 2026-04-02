const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');


const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication token required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return sendError(res, 'User not found', 401);
    }

    if (user.status === 'inactive') {
      return sendError(res, 'Account is deactivated. Contact an administrator.', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(`Auth failure: ${error.message}`);
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Token expired. Please log in again.', 401);
    }
    return sendError(res, 'Invalid authentication token', 401);
  }
};


const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        `Access denied. Required role(s): ${roles.join(', ')}`,
        403
      );
    }
    next();
  };
};

module.exports = { authenticate, authorize };
