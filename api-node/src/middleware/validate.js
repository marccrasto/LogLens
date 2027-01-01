const { HttpError } = require('../utils/httpError');

const LEVELS = ['debug', 'info', 'warn', 'error'];
const MAX_BATCH = 500;
const METHODS = ["GET", "POST", "PATCH", "PUT", "DELETE", "HEAD", "OPTIONS", "CONNECT", "TRACE"];

const routeRegex = /^\/(?:(?:[a-zA-Z0-9._~-]+|:[a-zA-Z_$][a-zA-Z0-9_$]*)(?:\/(?:[a-zA-Z0-9._~-]+|:[a-zA-Z_$][a-zA-Z0-9_$]*))*\/?)?$/;
const pathRegex = /^\/(?:[a-zA-Z0-9\-._~!$&'()*+,;=:@]|%[0-9A-Fa-f]{2})*(?:\/(?:[a-zA-Z0-9\-._~!$&'()*+,;=:@]|%[0-9A-Fa-f]{2})*)*$/;
const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;


function isValidISODate(str) {
  if (typeof str !== 'string') return false;

  if (!isoRegex.test(str)) return false;

  const date = new Date(str);
  return !Number.isNaN(date.getTime());
}

function validateLogBatch(req, res, next) {
  if (!Array.isArray(req.body) || req.body.length === 0 || req.body.length > MAX_BATCH) {
    // You have to return other wise the function won't stop and will continue onto next() which will proceed to send the logs to the respective route logic
    return next(new HttpError(400, `Request Body must be an array and should have 1 - ${MAX_BATCH} logs`));
  }

  const logs = req.body;
  const problems = [];
  for (let i=0; i < logs.length; i++) {
    const log = logs[i];
    // Check if log is an object
    if (typeof log !== 'object' || log === null || Array.isArray(log)) {
      problems.push(`[${i}] must be an object`);
      continue;
    }
    const { service, created_at, level, message, method, route, path, status, latency_ms, request_id, payload } = logs[i];
    if (!service || typeof service !== "string" || service.length < 1 || service.length > 50) {
      problems.push(`[${i}]. service is required and must be of type 'string' and must contain 1-50 characters`);
    }
    if (!created_at || !isValidISODate(created_at)) {
      problems.push(`[${i}]. created_at is required and must be valid ISO date string that parses to a valid date`);
    }
    if (!level || !LEVELS.includes(level)) {
      problems.push(`[${i}]. level is required and must be one of ${LEVELS.join(", ")}`);
    }
    if (!message || typeof message !== "string" || message.length < 1 || message.length > 2000) {
      problems.push(`[${i}]. message is required and must be of type 'string' and must contain 1-2000 characters`);
    }
    if (method !== undefined && (typeof method !== "string" || !METHODS.includes(method))) {
      problems.push(`[${i}]. method must be of type 'string' and should be one of ${METHODS.join(", ")}`);
    }
    // Do typeof before regex testing as .test() converts non strings to text
    if (route !== undefined && (typeof route !== "string" || !routeRegex.test(route))) {
      problems.push(`[${i}]. route must be a string and valid (example: "/orders/:id")`);
    }
    if (path !== undefined && (typeof path !== "string" || !pathRegex.test(path))) {
      problems.push(`[${i}]. path must be a string and valid (example: "/orders/123")`);
    }
    if (status !== undefined && (!Number.isInteger(status) || status < 100 || status > 599)) {
      problems.push(`[${i}]. status must be an integer between 100 - 599`);
    }
    if (latency_ms !== undefined && (!Number.isInteger(latency_ms) || latency_ms < 0)) {
      problems.push(`[${i}]. latency_ms must be an integer between >= 0`);
    }
    if (request_id !== undefined && typeof request_id !== "string") {
      problems.push(`[${i}]. request_id must be a string`);
    }
    // Null payloads are allowed (ordinary logs with no extra data)
    if (payload !== undefined && (typeof payload !== "object" || Array.isArray(payload))) {
      problems.push(`[${i}]. payload must be an object`);
    }
  }
  if (problems.length > 0) {
    return next(new HttpError(400, 'Invalid Log Batch', problems));
  }
  next();
}

module.exports = { validateLogBatch, LEVELS, MAX_BATCH };
