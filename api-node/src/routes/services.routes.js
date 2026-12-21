const express = require('express');
const { listServices } = require('../db/serviceQueries');

// Every service with its error count over the last 24 hours.
// It starts out using the N+1 version; you fix it in TODO Q4.
function servicesRouter() {
  const router = express.Router();

  router.get('/', async (req, res) => {
    res.json({ items: await listServices({ hours: 24 }) });
  });

  return router;
}

module.exports = { servicesRouter };
