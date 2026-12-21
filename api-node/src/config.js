const path = require('node:path');

// Settings come from environment variables (see .env.example), with local defaults.
const toInt = (value, fallback) => (value ? Number.parseInt(value, 10) : fallback);

module.exports = {
  port: toInt(process.env.PORT, 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://loglens:loglens@127.0.0.1:5432/loglens',
  dbSsl: process.env.DB_SSL === 'true',
  dbCaPath: process.env.DB_CA_PATH,
  analyticsUrl: process.env.ANALYTICS_URL ?? 'http://127.0.0.1:8000',
  frontendDir: process.env.FRONTEND_DIR ?? path.join(__dirname, '..', '..', 'frontend'),
  recentPerService: toInt(process.env.RECENT_PER_SERVICE, 5000),
  logLevel: process.env.LOG_LEVEL ?? 'info',
};
