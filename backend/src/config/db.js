import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import { initAndSeedSqlite } from './initSqliteDb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQLITE_PATH = path.resolve(__dirname, '../../../database/sonaa.db');

const usePostgres = Boolean(process.env.DATABASE_URL);

let pgPool = null;
let sqliteDb = null;

if (usePostgres) {
  const { Pool } = pg;
  pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
} else {
  sqliteDb = new DatabaseSync(SQLITE_PATH);
  initAndSeedSqlite(sqliteDb);
}

function adaptSqlForSqlite(sql, params = []) {
  const orderedParams = [];
  let adapted = sql
    .replace(/::int\b|::numeric\b|::text\b/gi, '')
    .replace(/\bILIKE\b/gi, 'LIKE')
    .replace(/\bNOW\(\)/gi, 'CURRENT_TIMESTAMP')
    .replace(/\bFOR UPDATE\b/gi, '')
    .replace(/\bTRUE\b/gi, '1')
    .replace(/\bFALSE\b/gi, '0')
    .replace(/\$(\d+)/g, (_, idx) => {
      orderedParams.push(params[Number(idx) - 1]);
      return '?';
    });

  return { adapted, orderedParams };
}

function runSqlite(sql, params = []) {
  const { adapted, orderedParams } = adaptSqlForSqlite(sql, params);
  const trimmed = adapted.trim();
  const stmt = sqliteDb.prepare(trimmed);

  const isSelectOrReturning =
    /^(SELECT|WITH|PRAGMA)\b/i.test(trimmed) || /\bRETURNING\b/i.test(trimmed);

  if (isSelectOrReturning) {
    const rows = stmt.all(...orderedParams);
    return { rows, rowCount: rows.length };
  }
  const info = stmt.run(...orderedParams);
  return { rows: [], rowCount: info.changes };
}

export async function query(text, params = []) {
  if (usePostgres) {
    return pgPool.query(text, params);
  }
  return runSqlite(text, params);
}

export async function withTransaction(callback) {
  if (usePostgres) {
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  sqliteDb.exec('BEGIN');
  try {
    const client = {
      query: async (sql, params = []) => runSqlite(sql, params),
    };
    const result = await callback(client);
    sqliteDb.exec('COMMIT');
    return result;
  } catch (err) {
    sqliteDb.exec('ROLLBACK');
    throw err;
  }
}
