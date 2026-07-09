const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const errorLogPath = path.join(logsDir, 'error.log');
const combinedLogPath = path.join(logsDir, 'combined.log');

/**
 * Log error to file
 */
const logError = (error, req = null) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    message: error.message,
    stack: error.stack,
    statusCode: error.statusCode || 500,
    ...(req && {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userId: req.user?._id
    })
  };

  const logString = JSON.stringify(logEntry) + '\n';

  // Append to error log
  fs.appendFileSync(errorLogPath, logString);

  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', logEntry);
  }
};

/**
 * Log general info to file
 */
const logInfo = (message, data = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level: 'info',
    message,
    ...data
  };

  const logString = JSON.stringify(logEntry) + '\n';
  fs.appendFileSync(combinedLogPath, logString);
};

module.exports = {
  logError,
  logInfo
};
