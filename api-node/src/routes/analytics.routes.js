const express = require('express');
const config = require('../config');
const { HttpError } = require('../utils/httpError');

// Node forwards /api/analytics/* to the FastAPI service. The browser only ever
// talks to one origin, and FastAPI never has to be exposed to the internet.
//
// Only known endpoint names are forwarded. Building the upstream URL straight
// from user input would let a client make the server request paths you never
// meant to expose (a cousin of SSRF, server-side request forgery).
const ALLOWED = new Set(['error-rate', 'latency', 'spikes']);

function analyticsRouter() {
  const router = express.Router();

  router.get('/:name', async (req, res) => {
    if (!ALLOWED.has(req.params.name)) throw new HttpError(404, 'Unknown analytics endpoint');

    const url = new URL(`/analytics/${req.params.name}`, config.analyticsUrl);
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value === 'string') url.searchParams.set(key, value);
    }

    // TODO X1: pass the request ID on, and add a timeout
    //
    // STEPS
    //   1. Send the ID from M1 with the request: headers: { 'x-request-id': req.id }.
    //      FastAPI's middleware (P7) reuses it, so both services log the same ID.
    //   2. Add signal: AbortSignal.timeout(5000). If FastAPI doesn't answer in 5 s,
    //      fetch throws an error named 'TimeoutError'; respond 504 in that case
    //      (keep 502 for "couldn't connect at all").
    // CHECK: curl -i "localhost:3000/api/analytics/error-rate" -H 'X-Request-Id: trace-me-1'
    //        Then find trace-me-1 in both services' logs.
    //
    // INTERVIEW Q: Why does a call to another service need a timeout?
    // A: Without one, a hung downstream service makes every request wait for it.
    //    Connections and memory pile up until this service falls over too: a
    //    cascading failure. Timeouts (plus retries with backoff, and circuit
    //    breakers that stop calling a failing service for a while) contain it.
    // INTERVIEW Q: 502 vs 503 vs 504?
    // A: 502 Bad Gateway: the upstream sent a bad response or refused the
    //    connection. 503 Service Unavailable: this service is overloaded or down
    //    for maintenance. 504 Gateway Timeout: the upstream didn't answer in time.
    let upstream;
    try {
      upstream = await fetch(url);
    } catch {
      throw new HttpError(502, 'Analytics service unavailable');
    }

    const body = await upstream.json().catch(() => ({ error: 'Bad response from analytics service' }));
    res.status(upstream.status).json(body);
  });

  return router;
}

module.exports = { analyticsRouter };
