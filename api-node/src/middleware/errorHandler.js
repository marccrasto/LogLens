const logger = require('../logger');

// TODO M4: one central error handler
//
// WHAT: Express treats a middleware with FOUR parameters (err, req, res, next)
//   as an error handler. Anything thrown in a route, or passed to next(err),
//   ends up here. Registered last in app.js.
// WHY: One place decides how errors look to clients and what gets logged, so
//   every endpoint is consistent and nothing leaks.
// STEPS
//   1. If res.headersSent, return next(err). (The response already started;
//      Express's default handler closes the connection.)
//   2. status = err.status ?? 500. HttpError sets .status, and express.json()
//      sets status 400 on invalid JSON.
//   3. If status >= 500: log the whole error (logger.error, or req.log.error once
//      Pino is in) and respond { error: 'Internal server error', requestId: req.id }.
//      Never send err.message or the stack for a 500: they can leak SQL, table
//      names or file paths.
//   4. Otherwise respond { error: err.message, details: err.details, requestId: req.id }.
// CHECK
//   curl -i localhost:3000/api/logs/abc   (after L2)  -> 400 with your message
//   curl -i -X POST localhost:3000/api/logs -H 'content-type: application/json' -d '{bad'
//                                                     -> 400, not 500
//
// INTERVIEW Q: How does Express handle errors thrown in async route handlers?
// A: Express 5 (used here) catches a rejected promise from a handler and passes
//    it to next(err) for you. In Express 4 it didn't: you needed try/catch or an
//    asyncHandler wrapper, otherwise the request hung and Node logged an
//    unhandled promise rejection.
// INTERVIEW Q: When is an error a 4xx and when is it a 5xx?
// A: 4xx: the client did something wrong and should change the request
//    (400 bad input, 401 not logged in, 403 not allowed, 404 not found,
//    409 conflict, 429 too many requests). 5xx: the server failed, and the same
//    request might work later (500 bug, 502 bad upstream, 503 unavailable,
//    504 upstream timeout). Alarms usually watch the 5xx rate.

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Your code goes here
  logger.error(err);
  next(err); // placeholder: Express's default handler
}

module.exports = { errorHandler };
