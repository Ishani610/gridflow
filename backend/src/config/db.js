import mysql from 'mysql2/promise';
import { env, serverOptions } from './env.js';

export const pool = mysql.createPool({
  ...serverOptions,
  database: env.db.database,
  connectionLimit: 5,
  maxIdle: 2,
  idleTimeout: 60_000,
  enableKeepAlive: true,
  timezone: 'Z', // dates are written and read as UTC
  charset: 'utf8mb4',
  supportBigNumbers: true,
  decimalNumbers: true,
});

// Keep CURRENT_TIMESTAMP in UTC whatever the server's own time zone is.
pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));

/** Runs `work` in a transaction, rolling back when it throws. */
export async function transaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
