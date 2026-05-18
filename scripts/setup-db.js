const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const config = require('../src/config/config');

async function run() {
  const adminPool = new Pool({ ...config.db, database: 'postgres' });
  const dbName = config.db.database;
  const exists = await adminPool.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);

  if (!exists.rows.length) {
    await adminPool.query(`CREATE DATABASE ${dbName}`);
    console.log(`Base ${dbName} creada.`);
  }

  await adminPool.end();

  const pool = new Pool(config.db);
  const databaseSql = fs.readFileSync(path.join(__dirname, '..', 'database.sql'), 'utf8');

  await pool.query(databaseSql);
  await pool.end();
  console.log(`DDL y datos semilla cargados en ${dbName}.`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
