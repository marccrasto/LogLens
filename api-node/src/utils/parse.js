const { HttpError } = require('./httpError');

// TODO U2: parse query-string values safely
//
// WHAT: Everything in req.query arrives as a STRING (or an array, if the key is
//   repeated: ?limit=5&limit=6 gives ['5', '6']), or undefined. These helpers
//   turn it into the type you want, or reject it with a 400.
// WHY: JavaScript's conversions are full of traps:
//   Number('') === 0, Number(' 12 ') === 12, parseInt('10abc') === 10,
//   new Date('nonsense') is an Invalid Date that doesn't throw.
//   A route that trusts req.query will eventually send garbage to the database.
//
// parseLimit(value, { min = 1, max = 100, fallback = 50 } = {})
//   1. undefined or '' -> return fallback.
//   2. Must be a string of digits only (test it with /^\d+$/), else 400.
//   3. Convert it, then CLAMP it into [min, max] (don't reject 500, return max).
//
// parseTimestamp(value, name)
//   Accepts an ISO date string ('2026-12-20T14:05:00Z') or epoch milliseconds
//   ('1766239500000'). Returns milliseconds (a number), or undefined if value
//   is undefined. Anything unparseable -> throw new HttpError(400, `Invalid ${name}`).
//   Hint: Number.isNaN(new Date(x).getTime()) detects an Invalid Date.
//
// parseList(value)
//   'payments,auth' -> ['payments', 'auth'] (trimmed, empties removed);
//   undefined -> [].
//
// CHECK: these get exercised by L1 and T1. Try ?limit=abc (400), ?limit=9999 (100 rows).
//
// INTERVIEW Q: Why clamp the limit instead of trusting the client?
// A: Without a maximum, one request with ?limit=10000000 makes the database read
//    and the server serialise millions of rows: an easy denial of service.
//    Server-side limits protect you from clients that are buggy or malicious.

function parseLimit(value, { min = 1, max = 100, fallback = 50 } = {}) {
  // Your code goes here
  throw new Error('TODO U2: parseLimit() not implemented');
}

function parseTimestamp(value, name) {
  // Your code goes here
  throw new Error('TODO U2: parseTimestamp() not implemented');
}

function parseList(value) {
  // Your code goes here
  throw new Error('TODO U2: parseList() not implemented');
}

module.exports = { parseLimit, parseTimestamp, parseList };
