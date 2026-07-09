const { logError } = require('../utils/logger');

/**
 * Handle MongoDB Cast Errors (Invalid ObjectId)
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return { message, statusCode: 400 };
};

/**
 * Handle MongoDB Duplicate Key Errors
 */
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `Duplicate field value: ${field} = "${value}". Please use another value.`;
  return { message, statusCode: 400 };
};

/**
 * Handle MongoDB Validation Errors
 */
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return { message, statusCode: 400 };
};

/**
 * Handle JWT Errors
 */
const handleJWTError = () => {
  return { message: 'Invalid token. Please log in again.', statusCode: 401 };
};

const handleJWTExpiredError = () => {
  return { message: 'Your token has expired. Please log in again.', statusCode: 401 };
};

/**
 * Send error response in development
 */
const sendErrorDev = (err, req, res) => {
  res.status(err.statusCode).json({
    success: false,
    statusCode: err.statusCode,
    message: err.message,
    error: err,
    stack: err.stack
  });
};

/**
 * Send error response in production
 */
const sendErrorProd = (err, req, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message
    });
  }
  // Programming or unknown error: don't leak error details
  else {
    console.error('💥 ERROR:', err);
    logError(err, req);

    res.status(500).json({
      success: false,
      statusCode: 500,
      message: 'Something went wrong on the server'
    });
  }
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else if (process.env.NODE_ENV === 'production') {
    let error = { ...err };
    error.message = err.message;

    // Handle specific error types
    if (err.name === 'CastError') {
      const castError = handleCastErrorDB(err);
      error.message = castError.message;
      error.statusCode = castError.statusCode;
      error.isOperational = true;
    }

    if (err.code === 11000) {
      const duplicateError = handleDuplicateFieldsDB(err);
      error.message = duplicateError.message;
      error.statusCode = duplicateError.statusCode;
      error.isOperational = true;
    }

    if (err.name === 'ValidationError') {
      const validationError = handleValidationErrorDB(err);
      error.message = validationError.message;
      error.statusCode = validationError.statusCode;
      error.isOperational = true;
    }

    if (err.name === 'JsonWebTokenError') {
      const jwtError = handleJWTError();
      error.message = jwtError.message;
      error.statusCode = jwtError.statusCode;
      error.isOperational = true;
    }

    if (err.name === 'TokenExpiredError') {
      const expiredError = handleJWTExpiredError();
      error.message = expiredError.message;
      error.statusCode = expiredError.statusCode;
      error.isOperational = true;
    }

    sendErrorProd(error, req, res);
  }
};

module.exports = errorHandler;