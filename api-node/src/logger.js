// TODO (yours, Pino): replace this console stand-in with a Pino logger.
// - JSON in production, pino-pretty locally.
// - Match the Python service's field names so CloudWatch queries work for both:
//     level as a string label:  formatters: { level: (label) => ({ level: label }) }
//     ISO time:                 timestamp: pino.stdTimeFunctions.isoTime
//     base: { service: 'api-node' }; messages under "msg" (Pino's default)
// - Redact secrets (authorization headers, DATABASE_URL).
// - pino-http goes in app.js (see the comment there).
module.exports = {
  debug: () => {},
  info: (...args) => console.log(...args),
  warn: (...args) => console.warn(...args),
  error: (...args) => console.error(...args),
};
