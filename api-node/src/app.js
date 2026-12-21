const express = require('express');
const config = require('./config');
const { requestId } = require('./middleware/requestId');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { healthRouter } = require('./routes/health.routes');
const { logsRouter } = require('./routes/logs.routes');
const { timelineRouter } = require('./routes/timeline.routes');
const { servicesRouter } = require('./routes/services.routes');
const { analyticsRouter } = require('./routes/analytics.routes');

// Builds the app without starting it, so Jest + Supertest can import it directly.
function createApp({ store }) {
  const app = express();
  app.disable('x-powered-by');

  // TODO (carry-over, with Nginx): app.set('trust proxy', 1) once Nginx is in front (see M2).

  app.use(requestId);

  // TODO (yours, Pino): app.use(pinoHttp({ logger, genReqId: (req) => req.id, ... }))
  // Place it here, AFTER requestId, so every log line has the ID.
  // C10: log the route PATTERN as well as the path. "/api/logs/:id" groups all
  // requests to that endpoint in CloudWatch; "/api/logs/981234" doesn't.
  // req.route is only set after routing, so read it when the response finishes,
  // e.g. customProps: (req) => ({ route: req.route ? req.baseUrl + req.route.path : undefined })

  app.use(express.json({ limit: '1mb' }));

  app.use(healthRouter({ store }));
  app.use('/api/logs', logsRouter({ store }));
  app.use('/api/timeline', timelineRouter({ store }));
  app.use('/api/services', servicesRouter());
  app.use('/api/analytics', analyticsRouter());
  app.use(express.static(config.frontendDir));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
