const { HttpError } = require('./httpError');

// TODO U1: opaque pagination cursors
//
// WHAT: The API hands the client a cursor string with each page. The client
//   sends it back to get the next page, without knowing what's inside.
//   Inside is a small object, e.g. { offset: 50 } now, or
//   { created_at: '2026-12-20T14:05:00.123Z', id: '981234' } after Q6.
// WHY OPAQUE: You can change the pagination strategy (offset to keyset) without
//   breaking clients, and clients can't build their own cursors that depend on
//   how it works internally.
// STEPS
//   encodeCursor(data): JSON.stringify it, then turn it into base64url text:
//     Buffer.from(text, 'utf8').toString('base64url')
//     (base64url is base64 without + / =, so it's safe in a URL query string.)
//   decodeCursor(value):
//     1. Reverse the steps above inside try/catch: Buffer.from(value, 'base64url'),
//        .toString('utf8'), then JSON.parse.
//     2. If anything throws, or the result isn't a plain object (null, a number,
//        an array), throw new HttpError(400, 'Invalid cursor').
//     Never let a bad cursor reach the database as-is.
// CHECK: in `node`: const c = require('./src/utils/cursor');
//        c.decodeCursor(c.encodeCursor({ offset: 50 }))  gives  { offset: 50 }
//        c.decodeCursor('garbage!!')                      throws a 400 HttpError
//
// INTERVIEW Q: Is base64 encryption? Can the client tamper with the cursor?
// A: No. base64 is just encoding; anyone can decode it. A client could edit the
//    cursor, which is fine here because it only changes which public rows they
//    see. If tampering mattered, you'd sign it with an HMAC (or encrypt it) and
//    reject cursors whose signature doesn't match.

function encodeCursor(data) {
  // Your code goes here
  throw new Error('TODO U1: encodeCursor() not implemented');
}

function decodeCursor(value) {
  // Your code goes here
  throw new Error('TODO U1: decodeCursor() not implemented');
}

module.exports = { encodeCursor, decodeCursor };
