const env = require('./config/env');
const db = require('./config/db.postgres');
const mongo = require('./config/db.mongo');
const app = require('./app');

async function main() {
  await db.initializeSchema();

  // MongoDB (streaming) is optional: the API reads and writes Postgres, so an
  // unreachable Mongo logs a warning instead of blocking startup.
  try {
    await mongo.connect();
  } catch (error) {
    console.warn('[mongo] not connected:', error.message);
  }

  // Idempotent: each seed block skips itself when its table already has rows.
  const { seed } = require('../scripts/seed');
  try {
    await seed({ quiet: true });
  } catch (error) {
    console.error('[seed] skipped:', error.message);
  }

  const port = Number(env.port) || 4000;
  const server = app.listen(port, '127.0.0.1', () => {
    const bound = server.address().port;
    console.log(`JourneyPlay API listening on http://127.0.0.1:${bound}`);
    console.log(`  driver: ${db.driver()}${db.dataDir() ? ` (${db.dataDir()})` : ''}`);
    console.log(`  mongo:  ${mongo.isConnected() ? 'connected' : 'not connected (optional)'}`);
    console.log(`  health: http://127.0.0.1:${bound}/api/health`);
    console.log('  demo:   demo@journeyplay.com / journeyplay');
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received, closing database…`);
    server.close(async () => {
      await db.close();
      if (mongo.isConnected()) await mongo.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('Failed to start JourneyPlay API:', error);
  process.exit(1);
});
