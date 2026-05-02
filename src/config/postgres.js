const { Pool } = require('pg');

const connectionString =
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URI ||
  'postgres://postgres:postgres@127.0.0.1:5432/ecommerce';

const pool = new Pool({ connectionString });

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error', err);
});

async function initPostgres() {
  try {
    await pool.query('SELECT 1');

    const { runMigrations } = require('./runMigrations');
    await runMigrations(pool);

    console.log('PostgreSQL connected successfully');
  } catch (err) {
    console.error('PostgreSQL connection error:', err.message);
    throw err;
  }
}

module.exports = { pool, initPostgres };
