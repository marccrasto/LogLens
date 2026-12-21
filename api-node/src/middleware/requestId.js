const { randomUUID } = require('node:crypto');

// TODO M1 (carry-over C10): request IDs, with validation
//
// WHAT: Give every request an ID. Every log line for that request includes it,
//   and Node passes it on to FastAPI (X1), so you can follow one request through
//   both services, e.g. in CloudWatch Logs Insights: filter requestId = "...".
// WHY VALIDATE: If a client (or Nginx) sends X-Request-Id, reusing it keeps the
//   trail connected. But it's client input: someone could send a 10 KB header,
//   or text with newlines that forges fake log lines (log injection).
// STEPS
//   1. Read the incoming header: req.get('x-request-id').
//   2. If it's a string that matches REQUEST_ID_PATTERN, use it. Otherwise
//      generate a new one with randomUUID().
//   3. Store it on req.id (pino-http reads req.id too) and send it back:
//      res.set('X-Request-Id', id).
//   4. Keep the next() call at the end.
// CHECK
//   curl -i localhost:3000/health -H 'X-Request-Id: abc-123'    -> header comes back as abc-123
//   curl -i localhost:3000/health -H 'X-Request-Id: <script>'   -> header is a fresh UUID
//
// INTERVIEW Q: What is Express middleware, and why does the order matter?
// A: A function (req, res, next) that runs on every request (or every request
//    to a path), in the order it was registered. It can change req/res, end the
//    response, or call next() to pass control on. Request IDs come first so
//    everything after (logging, routes, errors) can use the ID; the error
//    handler comes last so it can catch errors from everything before it.
//
// INTERVIEW Q: What's a correlation ID, and how does it relate to tracing?
// A: An ID attached to a request and passed on to every service it touches, so
//    their logs can be joined up. Distributed tracing (OpenTelemetry, AWS X-Ray)
//    builds on this: a trace ID for the whole request plus a span ID for each step.

const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

function requestId(req, res, next) {
  // Your code goes here
  next();
}

module.exports = { requestId, REQUEST_ID_PATTERN };
