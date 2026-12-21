const express = require('express');
const { parseLimit, parseTimestamp, parseList } = require('../utils/parse');
const { HttpError } = require('../utils/httpError');

function timelineRouter({ store }) {
  const router = express.Router();

  // TODO T1: GET /api/timeline, the live combined timeline (from memory, not the database)
  //
  // QUERY STRING: from (ISO date or epoch ms, default 15 minutes ago),
  //               limit (default 100, max 500), services (comma-separated)
  // STEPS
  //   1. from = parseTimestamp(req.query.from, 'from') ?? Date.now() - 15 * 60_000
  //   2. limit = parseLimit(req.query.limit, { max: 500, fallback: 100 })
  //   3. services = parseList(req.query.services)
  //   4. res.json({ from: new Date(from).toISOString(), items: store.timeline({ from, limit, services }) })
  //   store.timeline uses your lowerBound (A4) and mergeKSorted (A3).
  // CHECK
  //   curl "localhost:3000/api/timeline?limit=5"
  //   curl "localhost:3000/api/timeline?services=payments,auth&from=2026-12-20T15:00:00Z"
  //
  // INTERVIEW Q: When would you cache data in memory instead of querying the database?
  // A: When it's read far more often than it changes, small enough to fit, and
  //    a little staleness is fine. Trade-offs: it disappears on restart, each
  //    server instance has its own copy (they can disagree), and it needs a size
  //    limit. A shared cache like Redis fixes the last two.
  router.get('/', async (req, res) => {
    // Your code goes here
    throw new HttpError(501, 'TODO T1: GET /api/timeline');
  });

  // Counts and slowest requests over the last few minutes (countBy and topK).
  router.get('/summary', (req, res) => {
    const minutes = Number.parseInt(req.query.minutes, 10);
    const windowMs = (Number.isInteger(minutes) && minutes > 0 && minutes <= 60 ? minutes : 5) * 60_000;
    res.json(store.summary({ windowMs }));
  });

  return router;
}

module.exports = { timelineRouter };
