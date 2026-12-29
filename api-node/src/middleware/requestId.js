const { randomUUID } = require('node:crypto');

const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

function requestId(req, res, next) {
  const header = req.get('x-request-id') ?? '';
  let id;
  if (REQUEST_ID_PATTERN.test(header)) {
    id = header;
  }
  else {
    id = randomUUID();
  }
  req.id = id;
  res.set('X-Request-Id', id);
  next();
}

module.exports = { requestId, REQUEST_ID_PATTERN };
