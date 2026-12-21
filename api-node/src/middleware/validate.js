const { HttpError } = require('../utils/httpError');

// TODO M3: validate the body of POST /api/logs
//
// WHAT: Check the request body has the right shape BEFORE it reaches the route
//   or the database, and reply 400 with a list of problems if it doesn't.
// WHY: Never trust the client. Without this, a missing field becomes a
//   database error (a 500, which looks like YOUR bug), a 50,000-item batch
//   ties up the database, and a typo in a level slips in as bad data.
//
// THE BODY must be an array of 1 to MAX_BATCH logs. Each log:
//   service     string, 1-50 chars                           (required)
//   created_at  ISO date string that parses to a valid date   (required)
//   level       one of LEVELS                                 (required)
//   message     string, 1-2000 chars                          (required)
//   method      string, optional
//   route       string, optional   e.g. "/orders/:id" (the pattern)
//   path        string, optional   e.g. "/orders/123" (the actual URL)
//   status      integer 100-599, optional
//   latency_ms  integer >= 0, optional
//   request_id  string, optional (the database checks it's a UUID)
//   payload     object, optional
//
// STEPS
//   1. If req.body isn't an array, or its length is 0 or over MAX_BATCH, call
//      next(new HttpError(400, '...')) and return.
//   2. Loop through the logs and collect EVERY problem in an array, like
//      `[3].level must be one of debug, info, warn, error`, instead of stopping
//      at the first one. The client can fix everything in one go.
//   3. If there are problems: next(new HttpError(400, 'Invalid log batch', problems)).
//      Otherwise next().
//   Tip: Number.isInteger(x) is false for '5', 5.5 and NaN. That's what you want.
// CHECK
//   curl -i -X POST localhost:3000/api/logs -H 'content-type: application/json' \
//     -d '[{"service":"payments","level":"loud"}]'
//   -> 400 with details listing created_at, level and message
//
// INTERVIEW Q: 400 vs 422 for invalid input?
// A: 400 Bad Request means the request is malformed. 422 Unprocessable Content
//    means it's well-formed but fails validation. FastAPI uses 422; many Express
//    APIs use 400 for both. Either is fine if you're consistent and document it.
// INTERVIEW Q: Hand-written validation vs a library?
// A: Libraries like zod or joi (or Pydantic in Python) declare the schema once,
//    give consistent error messages, and can also give you TypeScript types.
//    Writing it by hand once shows you what they do for you.

const LEVELS = ['debug', 'info', 'warn', 'error'];
const MAX_BATCH = 500;

function validateLogBatch(req, res, next) {
  // Your code goes here
  next();
}

module.exports = { validateLogBatch, LEVELS, MAX_BATCH };
