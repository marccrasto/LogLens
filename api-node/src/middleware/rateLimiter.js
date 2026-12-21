const { SlidingWindowLog } = require('../algorithms/slidingWindow');

// TODO M2: rate limiter (uses your SlidingWindowLog from A5)
//
// WHAT: Allow each client at most `max` requests per `windowMs`. Anything over
//   that gets 429 Too Many Requests and a Retry-After header saying when to try again.
// WHY HERE: POST /api/logs writes to the database. One noisy client (or a buggy
//   service stuck in a retry loop) shouldn't be able to slow it down for everyone.
// STEPS (inside rateLimiter, before returning the middleware)
//   1. Create a Map: client key -> SlidingWindowLog(windowMs).
//   2. Return a middleware (req, res, next) that:
//      a. Works out key = keyFn(req) and gets that client's window from the Map,
//         creating one if needed.
//      b. Takes now = Date.now(). If window.count(now) >= max:
//           res.set('Retry-After', String(Math.ceil(window.retryAfterMs(now) / 1000)))
//           res.status(429).json({ error: 'Too many requests', requestId: req.id })
//         and return without calling next().
//      c. Otherwise window.hit(now) and next().
//   3. Memory: clients that stop sending leave windows behind forever. Every
//      windowMs, delete Map entries whose count(now) is 0. Use
//      setInterval(...).unref() so the timer doesn't keep Node (or Jest) running.
// CHECK (after M3, expect a few 400s for the empty batch, then 429s):
//   for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code}\n" \
//     -X POST localhost:3000/api/logs -H 'content-type: application/json' -d '[]'; done
//
// INTERVIEW Q: Fixed window vs sliding window vs token bucket?
// A: Fixed window counts per clock minute: cheap, but allows double bursts at
//    the boundary (max at 0:59, max again at 1:00). Sliding window log stores
//    each request's time: exact, but memory grows with max. Sliding window
//    counter blends the current and previous fixed windows: close enough, O(1)
//    memory. Token bucket adds tokens at a steady rate up to a cap: it allows
//    short bursts but enforces the average (used by AWS API Gateway, Stripe).
//
// INTERVIEW Q: Does this work with 3 copies of the API behind a load balancer?
// A: No. Each copy has its own Map, so a client effectively gets 3x the limit,
//    and limits reset on restart. Shared state fixes it: Redis with INCR +
//    EXPIRE (fixed window) or a sorted set of timestamps (sliding log).
//
// INTERVIEW Q: Why is req.ip a problem behind Nginx or a load balancer?
// A: Every request appears to come from the proxy, so everyone shares one limit.
//    app.set('trust proxy', 1) makes Express read X-Forwarded-For instead.
//    Only trust proxies you control, because clients can fake that header.

function rateLimiter({ windowMs = 60_000, max = 20, keyFn = (req) => req.ip } = {}) {
  // Your code goes here
  return (req, res, next) => next(); // placeholder: replace with your middleware
}

module.exports = { rateLimiter };
