const logger = require('../logger');

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status ?? 500;
  if (status >= 500) {
    logger.error(err);
    res.status(status).json({ error: 'Internal server error', requestId: req.id });
  }
  else {
    res.status(status).json({ error: err.message, details: err.details, requestId: req.id });
  }
}

module.exports = { errorHandler };
