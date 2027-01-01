const express = require('express');
const { parseLimit, parseTimestamp, parseList } = require('../utils/parse');

function timelineRouter({ store }) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const from = parseTimestamp(req.query.from, 'from') ?? Date.now() - 15 * 60_000;
    const limit = parseLimit(req.query.limit, { max: 500, fallback: 100 });
    const services = parseList(req.query.services);
    res.json({ from: new Date(from).toISOString(), items: store.timeline({ from, limit, services }) });
  });

  router.get('/summary', (req, res) => {
    const minutes = Number.parseInt(req.query.minutes, 10);
    const windowMs = (Number.isInteger(minutes) && minutes > 0 && minutes <= 60 ? minutes : 5) * 60_000;
    res.json(store.summary({ windowMs }));
  });

  return router;
}

module.exports = { timelineRouter };
