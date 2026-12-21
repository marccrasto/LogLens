const express = require('express');
const { pool } = require('../db/pool');

// Used by Docker, the deploy script's health check (C6) and the CloudWatch "app is down" alarm (C9).
function healthRouter({ store }) {
  const router = express.Router();

  router.get('/health', async (req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', recentLogs: store.size() });
    } catch {
      res.status(503).json({ status: 'unavailable', reason: 'database' });
    }
  });

  return router;
}

module.exports = { healthRouter };
