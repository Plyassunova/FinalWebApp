const fs = require('fs/promises');
const path = require('path');

async function ensureMigrationTable(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

async function runMigrations(pool, migrationsDir = path.join(process.cwd(), 'migrations')) {
  await ensureMigrationTable(pool);

  let migrationFiles = [];
  try {
    migrationFiles = await fs.readdir(migrationsDir);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return;
    }
    throw error;
  }

  const sqlFiles = migrationFiles.filter((file) => file.endsWith('.sql')).sort();

  for (const fileName of sqlFiles) {
    const alreadyApplied = await pool.query(
      'SELECT 1 FROM schema_migrations WHERE filename = $1',
      [fileName]
    );

    if (alreadyApplied.rowCount > 0) {
      continue;
    }

    const filePath = path.join(migrationsDir, fileName);
    const sql = await fs.readFile(filePath, 'utf8');

    await pool.query(sql);
    await pool.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [fileName]);
  }
}

module.exports = { runMigrations };