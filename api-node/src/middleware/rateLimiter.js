const { SlidingWindowLog } = require('../algorithms/slidingWindow');

function rateLimiter({ windowMs = 60_000, max = 20, keyFn = (req) => req.ip } = {}) {
  const map = new Map();
  const interval = setInterval(() => {
    // Keep it outside the for loop but inside the interval so that the time is read on every run, not once at startup
    const now = Date.now();
    for (const [key, clientWindow] of map) {
      if (clientWindow.count(now) === 0) {
        map.delete(key);
      }
    }
    // No clearInterval because the cleanup has to keep running. .unref() makes sure the timer doesn't keep node (or jest) running
    // if (map.size === 0) {
    //   clearInterval(interval);
    // }
  }, windowMs);
  interval.unref();
  return (req, res, next) => {
    const key = keyFn(req);
    let clientWindow = map.get(key);
    if (!clientWindow) {
      clientWindow = new SlidingWindowLog(windowMs);
      map.set(key, clientWindow);
    }
    const now = Date.now();
    if (clientWindow.count(now) >= max) {
      res.set('Retry-After', String(Math.ceil(clientWindow.retryAfterMs(now) / 1000)));
      res.status(429).json({ error: 'Too many requests', requestId: req.id });
      return;
    }
    clientWindow.hit(now);
    next();
  };
}

module.exports = { rateLimiter };
