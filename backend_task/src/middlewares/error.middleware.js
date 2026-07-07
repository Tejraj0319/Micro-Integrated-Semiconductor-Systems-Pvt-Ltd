const ApiResponse = require('../utils/ApiResponse');

const errorMiddleware = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const errors = err.errors || [];

  if (statusCode === 500) {
    return res.status(statusCode).json(ApiResponse.error('Internal server error', []));
  }

  return res.status(statusCode).json(ApiResponse.error(message, errors));
};

module.exports = errorMiddleware;
