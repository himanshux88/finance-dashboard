const { registerUser, loginUser } = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');


const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const { user, token } = await registerUser({ name, email, password, role });
    logger.info(`New user registered: ${email} (${user.role})`);
    return sendSuccess(res, { user, token }, 'Registration successful', 201);
  } catch (error) {
    next(error);
  }
};


const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser({ email, password });
    logger.info(`User logged in: ${email}`);
    return sendSuccess(res, { user, token }, 'Login successful');
  } catch (error) {
    next(error);
  }
};


const getMe = async (req, res) => {
  return sendSuccess(res, { user: req.user }, 'Profile fetched');
};

module.exports = { register, login, getMe };
