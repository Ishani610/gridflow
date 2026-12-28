import { pool } from '../config/db.js';

export const create = ({ name, email, message }) =>
  pool.execute('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)', [name, email, message]);

export async function list() {
  const [rows] = await pool.query(
    `SELECT id, name, email, message, handled_at AS handledAt, created_at AS createdAt
     FROM contact_messages ORDER BY handled_at IS NOT NULL, created_at DESC, id DESC LIMIT 200`);
  return rows;
}

export async function setHandled(id, handled) {
  const [found] = await pool.execute('SELECT id FROM contact_messages WHERE id = ?', [id]);
  if (!found.length) return false;
  await pool.execute(`UPDATE contact_messages SET handled_at = ${handled ? 'CURRENT_TIMESTAMP' : 'NULL'} WHERE id = ?`, [id]);
  return true;
}
