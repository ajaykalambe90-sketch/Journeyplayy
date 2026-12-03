/*
  PostgreSQL access for auth + travel.

  Two drivers, same SQL:
  - `pg`     — a real server (docker-compose.yml, or any PostgreSQL 14+)
  - `pglite` — embedded Postgres (WASM) stored on disk, used when no server answers

  DB_DRIVER:
    auto   (default) try pg, fall back to embedded Postgres
    pg     require pg (fails loudly)
    pglite always use the embedded database
*/

const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');
const env = require('./env');

const driver = (process.env.DB_DRIVER || 'auto').toLowerCase();
const DATA_DIR = process.env.PGLITE_DIR || path.join(process.cwd(), 'data', 'pg');

let pool = null;
let pglite = null;
let readyPromise = null;
let activeDriver = null;

const log = (...args) => {
  if (env.nodeEnv === 'development') console.log('[db]', ...args);
};

async function connectPg() {
  const candidate = new Pool({ ...env.postgres, connectionTimeoutMillis: 2000 });
  let client;
  try {
    client = await candidate.connect();
    await client.query('SELECT 1');
    return candidate;
  } finally {
    if (client) client.release();
  }
}

async function connectPglite() {
  const { PGlite } = require('@electric-sql/pglite');
  fs.mkdirSync(DATA_DIR, { recursive: true });
  return PGlite.create({ dataDir: DATA_DIR });
}

async function initialise() {
  if (activeDriver) return;

  if (driver !== 'pglite') {
    try {
      pool = await connectPg();
      activeDriver = 'pg';
      pool.on('error', (err) => console.error('[db] unexpected pg pool error:', err.message));
      log('using PostgreSQL at', `${env.postgres.host}:${env.postgres.port}/${env.postgres.database}`);
      return;
    } catch (error) {
      if (driver === 'pg') {
        throw new Error(`PostgreSQL is required (DB_DRIVER=pg) but unreachable: ${error.message}`);
      }
      log('PostgreSQL unreachable, using embedded Postgres:', error.message);
    }
  }

  pglite = await connectPglite();
  activeDriver = 'pglite';
  log('using embedded Postgres at', DATA_DIR);
}

const start = () => {
  if (!readyPromise) readyPromise = initialise();
  return readyPromise;
};

async function query(text, params = []) {
  await start();
  const began = Date.now();

  if (activeDriver === 'pg') {
    const result = await pool.query(text, params);
    if (env.nodeEnv === 'development') {
      log('query', { text: text.slice(0, 90).replace(/\s+/g, ' '), ms: Date.now() - began, rows: result.rowCount });
    }
    return result;
  }

  const result = await pglite.query(text, params);
  if (env.nodeEnv === 'development') {
    log('query', { text: text.slice(0, 90).replace(/\s+/g, ' '), ms: Date.now() - began, rows: result.rows.length });
  }
  return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
}

/** Multi-statement DDL: pool.query handles it; PGlite needs exec(). */
async function exec(sql) {
  await start();
  if (activeDriver === 'pg') {
    await pool.query(sql);
    return;
  }
  await pglite.exec(sql);
}

async function getClient() {
  await start();
  if (activeDriver !== 'pg') {
    throw new Error('Transactions via getClient() require the pg driver');
  }
  return pool.connect();
}

const initializeSchema = async () => {
  const schemaPath = path.join(__dirname, '../../migrations/schema.sql');
  if (!fs.existsSync(schemaPath)) {
    log('no schema.sql found at', schemaPath);
    return;
  }
  await exec(fs.readFileSync(schemaPath, 'utf8'));
  log('schema ready');
};

const close = async () => {
  if (pool) await pool.end();
  if (pglite) await pglite.close();
  pool = null;
  pglite = null;
  activeDriver = null;
  readyPromise = null;
};

module.exports = {
  query,
  exec,
  getClient,
  initializeSchema,
  close,
  driver: () => activeDriver,
  dataDir: () => (activeDriver === 'pglite' ? DATA_DIR : null),
  get pool() {
    return pool;
  },
};
