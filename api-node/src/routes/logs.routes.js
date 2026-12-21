const express = require('express');
const { searchLogs, getLogById, insertLogs } = require('../db/logQueries');
const { encodeCursor, decodeCursor } = require('../utils/cursor');
const { parseLimit } = require('../utils/parse');
const { HttpError } = require('../utils/httpError');
const { validateLogBatch, LEVELS } = require('../middleware/validate');
const { rateLimiter } = require('../middleware/rateLimiter');

// The router is built by a function that receives its dependencies (the store),
// instead of importing a global. That's dependency injection: in Jest you can
// pass in a fake store and test the routes without the real one.
function logsRouter({ store }) {
  const router = express.Router();

  // TODO L1: GET /api/logs, search with filters and pagination
  //
  // QUERY STRING: service, level, q (text search), day (YYYY-MM-DD), limit, cursor
  // STEPS
  //   1. Read the filters from req.query. Only keep string values; a repeated
  //      key arrives as an array, so treat that as missing or reject it.
  //   2. If level is given and isn't in LEVELS -> throw new HttpError(400, ...).
  //   3. If day is given and doesn't match /^\d{4}-\d{2}-\d{2}$/ -> 400.
  //   4. limit = parseLimit(req.query.limit) (U2).
  //   5. cursor = req.query.cursor ? decodeCursor(req.query.cursor) : undefined (U1).
  //   6. const { items, next } = await searchLogs({ service, level, q, day, cursor, limit })
  //   7. res.json({ items, next_cursor: next ? encodeCursor(next) : null })
  // CHECK
  //   curl "localhost:3000/api/logs?limit=3"
  //   curl "localhost:3000/api/logs?service=payments&level=error&limit=3"
  //   curl "localhost:3000/api/logs?limit=3&cursor=<next_cursor from above>"
  //   curl -i "localhost:3000/api/logs?level=loud"     -> 400
  //
  // INTERVIEW Q: Query parameters vs path parameters vs request body?
  // A: Path parameters identify a resource (/logs/42). Query parameters filter,
  //    sort or paginate a collection (/logs?level=error). The body carries data
  //    you're creating or changing (POST, PUT, PATCH). GET requests shouldn't
  //    have a body; many proxies and caches drop it.
  router.get('/', async (req, res) => {
    // Your code goes here
    throw new HttpError(501, 'TODO L1: GET /api/logs');
  });

  // TODO L2: GET /api/logs/:id, one log with its payload
  //
  // STEPS
  //   1. req.params.id must be digits only (/^\d+$/), else 400. Without this,
  //      /api/logs/abc reaches Postgres, which errors on a non-number: a 500.
  //   2. const log = await getLogById(req.params.id)
  //   3. No row -> throw new HttpError(404, 'Log not found'). Otherwise res.json(log).
  // CHECK: curl -i localhost:3000/api/logs/1   (200)
  //        curl -i localhost:3000/api/logs/999999999   (404)
  //        curl -i localhost:3000/api/logs/abc   (400)
  //
  // INTERVIEW Q: Why return 404 rather than 200 with null?
  // A: Status codes are how clients, proxies and monitoring understand the
  //    result without reading the body. 200 means it worked and here it is.
  //    A missing resource is a 404, so clients can branch on res.status.
  router.get('/:id', async (req, res) => {
    // Your code goes here
    throw new HttpError(501, 'TODO L2: GET /api/logs/:id');
  });

  // TODO L3: POST /api/logs, ingest a batch
  //
  // The middleware runs first, in order: the rate limiter (M2), then validation
  // (M3). If this handler runs, the body is a valid array.
  // STEPS
  //   1. const rows = await insertLogs(req.body)   (one query for the whole batch)
  //   2. store.add(rows) so the live timeline shows them straight away.
  //      This is where your mergeSort (A1) and mergeKSorted (A3) run.
  //   3. res.status(201).json({ inserted: rows.length, skipped: req.body.length - rows.length })
  //      (skipped = logs for services that don't exist)
  // CHECK
  //   curl -i -X POST localhost:3000/api/logs -H 'content-type: application/json' \
  //     -d '[{"service":"payments","created_at":"2026-12-20T15:00:02Z","level":"error","message":"card declined"},
  //          {"service":"payments","created_at":"2026-12-20T15:00:01Z","level":"info","message":"charge started"}]'
  //   Then GET /api/timeline: they appear in time order even though you sent them reversed.
  //
  // INTERVIEW Q: 200 vs 201 vs 202 for a POST?
  // A: 201 Created: the resources now exist. 202 Accepted: you've queued the work
  //    and it'll happen later (a real log pipeline usually puts logs on a queue
  //    like Kafka, SQS or Kinesis and returns 202). 200 OK: a POST that doesn't
  //    create anything, like a search.
  // INTERVIEW Q: What if the client retries a POST after a timeout?
  // A: The logs could be inserted twice, because POST isn't idempotent. Fixes:
  //    an Idempotency-Key header the server remembers, or a unique constraint
  //    (e.g. on request_id) with INSERT ... ON CONFLICT DO NOTHING.
  router.post(
    '/',
    rateLimiter({ windowMs: 60_000, max: 20 }),
    validateLogBatch,
    async (req, res) => {
      // Your code goes here
      throw new HttpError(501, 'TODO L3: POST /api/logs');
    },
  );

  return router;
}

module.exports = { logsRouter };
