// Creates the database (when allowed) and every table. Safe to run repeatedly.
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { env, serverOptions } from '../src/config/env.js';

const { database } = env.db;
if (!/^[A-Za-z0-9_]+$/.test(database)) throw new Error('DB_NAME may only contain letters, numbers and underscores.');

const conn = await mysql.createConnection({ ...serverOptions, multipleStatements: true });
try {
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${database}\``);
  await conn.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  console.log(`Schema is ready in database "${database}".`);
} finally {
  await conn.end();
}
