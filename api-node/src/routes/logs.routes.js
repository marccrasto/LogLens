const express = require('express');
const { searchLogs, getLogById, insertLogs } = require('../db/logQueries');
const { encodeCursor, decodeCursor } = require('../utils/cursor');
const { parseLimit } = require('../utils/parse');
const { HttpError } = require('../utils/httpError');
const { validateLogBatch, LEVELS } = require('../middleware/validate');
const { rateLimiter } = require('../middleware/rateLimiter');

function logsRouter({ store }) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const { service, level, q, day, limit, cursor } = req.query;
    const queries = [service, level, q, day, limit, cursor];
    const resolvedQueries = queries.map(query => typeof query === "string" ? query : undefined);
    // If it's not undefined and the level is not included
    if (resolvedQueries[1] && !LEVELS.includes(resolvedQueries[1])) {
      throw new HttpError(400, `Level must be one of ${LEVELS.join(", ")}`);
    }
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    // If it's not undefined and it doesn't match the date format
    if (resolvedQueries[3] && !dateRegex.test(resolvedQueries[3])) {
      throw new HttpError(400, "Date must be YYYY-MM-DD");
    }
    const parsedLimit = parseLimit(resolvedQueries[4]);
    const finalCursor = resolvedQueries[5] ? decodeCursor(resolvedQueries[5]) : undefined;
    const { items, next } = await searchLogs({ service: resolvedQueries[0], level: resolvedQueries[1], q: resolvedQueries[2], day: resolvedQueries[3], cursor: finalCursor, limit: parsedLimit });
    res.json({ items, next_cursor: next ? encodeCursor(next) : null });
  });

  router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const digitsRegex = /^\d+$/;
    if (!digitsRegex.test(id)) {
      throw new HttpError(400, "Id must be digits only");
    }
    const log = await getLogById(id);
    if (!log) {
      throw new HttpError(404, 'Log not found');
    }
    res.json(log);
  });

  router.post('/', rateLimiter({ windowMs: 60_000, max: 20 }), validateLogBatch, async (req, res) => {
    const rows = await insertLogs(req.body);
    store.add(rows);
    res.status(201).json({ inserted: rows.length, skipped: req.body.length - rows.length });
  });

  return router;
}

module.exports = { logsRouter };
