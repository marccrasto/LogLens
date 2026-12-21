const { HttpError } = require('../utils/httpError');

// Runs when no route matched.
function notFound(req, res, next) {
  next(new HttpError(404, `No route for ${req.method} ${req.path}`));
}

module.exports = { notFound };
