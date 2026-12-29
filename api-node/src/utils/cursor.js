const { HttpError } = require('./httpError');

function encodeCursor(data) {
  let result = JSON.stringify(data);
  result = Buffer.from(result, 'utf8').toString('base64url');
  return result;
}

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function decodeCursor(value) {
  let result;
  try {
    result = Buffer.from(value, 'base64url').toString('utf-8');
    result = JSON.parse(result);
  }
  catch {
    throw new HttpError(400, 'Invalid cursor');
  }

  if (!isPlainObject(result)) {
    throw new HttpError(400, 'Invalid cursor');
  }
  return result;
}

module.exports = { encodeCursor, decodeCursor };
