const config = require('./config');
const logger = require('./logger');
const { pool } = require('./db/pool');
const { recentLogs } = require('./db/logQueries');
const { RecentLogStore } = require('./store/recentLogs');
const { createApp } = require('./app');

async function main() {
  const store = new RecentLogStore({ capacityPerService: config.recentPerService });

  // Fill the live timeline from the database. The rows come back newest first,
  // so this is also a real workout for your mergeSort.
  try {
    store.add(await recentLogs(20_000));
    logger.info(`Timeline warmed up with ${store.size()} logs`);
  } catch (err) {
    logger.warn(`Timeline warm-up skipped: ${err.message}`);
  }

  const app = createApp({ store });
  const server = app.listen(config.port, () => logger.info(`api-node listening on port ${config.port}`));

  // Graceful shutdown (carry-over C5). `docker stop` sends SIGTERM, waits 10 s,
  // then sends SIGKILL. Stop taking new connections, let in-flight requests
  // finish, close the database pool, then exit. The timer is a safety net in
  // case a connection never closes.
  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 9_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main();
