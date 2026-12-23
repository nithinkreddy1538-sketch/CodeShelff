require('dotenv').config();

const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Client } = require('pg');

const sourcePath = path.resolve(process.env.SOURCE_SQLITE || path.join(__dirname, '..', 'data', 'database.sqlite'));
if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to the Render Postgres connection string before importing.');
  process.exit(1);
}
if (!process.argv.includes('--replace')) {
  console.error('This import replaces all data in the destination database. Re-run with --replace to confirm.');
  process.exit(1);
}

const sqlite = new sqlite3.Database(sourcePath, sqlite3.OPEN_READONLY);
const postgres = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
});

function readRows(table) {
  return new Promise((resolve, reject) => {
    sqlite.all(`SELECT * FROM ${table} ORDER BY id ASC`, (err, rows) => err ? reject(err) : resolve(rows));
  });
}

async function insertRows(table, columns, rows) {
  for (const row of rows) {
    const values = columns.map((column) => row[column] ?? null);
    const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
    await postgres.query(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`,
      values,
    );
  }
}

async function main() {
  await postgres.connect();
  const subjects = await readRows('subjects');
  const folders = await readRows('folders');
  const programs = await readRows('programs');

  await postgres.query('BEGIN');
  try {
    await postgres.query('DELETE FROM programs');
    await postgres.query('DELETE FROM folders');
    await postgres.query('DELETE FROM subjects');
    await insertRows('subjects', ['id', 'name', 'description', 'icon', 'created_at', 'expires_at'], subjects);
    await insertRows('folders', ['id', 'subject_id', 'name', 'description', 'created_at', 'expires_at'], folders);
    await insertRows('programs', [
      'id', 'subject_id', 'folder_id', 'title', 'description', 'author_name', 'language', 'code',
      'sample_output', 'tags', 'time_complexity', 'space_complexity', 'created_at', 'updated_at', 'expires_at',
    ], programs);
    for (const table of ['subjects', 'folders', 'programs']) {
      await postgres.query(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 1), COUNT(*) > 0) FROM ${table}`,
      );
    }
    await postgres.query("UPDATE app_retention SET expires_at = CURRENT_TIMESTAMP + INTERVAL '7 days', cleared_at = NULL WHERE id = 1");
    await postgres.query('COMMIT');
  } catch (err) {
    await postgres.query('ROLLBACK');
    throw err;
  }
  console.log(`Imported ${subjects.length} subjects, ${folders.length} folders, and ${programs.length} programs from ${sourcePath}.`);
}

main()
  .catch((err) => {
    console.error('SQLite to Postgres import failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.allSettled([new Promise((resolve) => sqlite.close(resolve)), postgres.end()]);
  });

