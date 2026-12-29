const { HttpError } = require('./httpError');

function parseLimit(value, { min = 1, max = 100, fallback = 50 } = {}) {
  if (value === '' || value === undefined) {
    return fallback;
  }
  const digits = /^\d+$/;
  if (!digits.test(value)) {
    throw new HttpError(400, "Limit must be a whole number");
  }
  let result = Number(value);
  if (result < min) {
    result = min;
  }
  if (result > max) {
    result = max;
  }
  return result;
}

function parseTimestamp(value, name) {
  if (value === '' || value === undefined) {
    return undefined;
  }

  const digits = /^\d+$/;

  // Value contains only digits
  if (digits.test(value)) {
    // Check if value is a valid epoch
    if (Number.isNaN(new Date(Number(value)).getTime())) {
      throw new HttpError(400, `Invalid ${name}`);
    }
    else {
      return Number(value);
    }
  }
  // Value doesn't contain only digits
  else {
    if (Number.isNaN(new Date(value).getTime())) {
      throw new HttpError(400, `Invalid ${name}`);
    }
    else {
      return new Date(value).getTime();
    }
  }
}

function parseList(value) {
  if (typeof value !== 'string') {
    return [];
  }

  // Splits, removes trailing spaces, and filters out empty strings
  return value.split(',').map(item => item.trim()).filter(item => item !== '');
}

module.exports = { parseLimit, parseTimestamp, parseList };
