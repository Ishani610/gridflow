import { pool } from '../config/db.js';

const COLUMNS = `id, name, email, phone, account_ref AS accountRef, address, role,
  token_version AS tokenVersion, created_at AS createdAt, updated_at AS updatedAt`;

export async function findById(id) {
  const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id]);
  return rows[0] ?? null;
}

/** Includes the password hash; only for credential checks. */
export async function findCredentials(where, value) {
  const column = where === 'id' ? 'id' : 'email';
  const [rows] = await pool.execute(`SELECT ${COLUMNS}, password_hash AS passwordHash FROM users WHERE ${column} = ?`, [value]);
  return rows[0] ?? null;
}

export async function create({ name, email, phone = null, accountRef = null, passwordHash, role = 'consumer' }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, phone, account_ref, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
    [name, email, phone, accountRef, passwordHash, role],
  );
  return findById(result.insertId);
}

export async function updateProfile(id, { name, phone, accountRef, address }) {
  await pool.execute('UPDATE users SET name = ?, phone = ?, account_ref = ?, address = ? WHERE id = ?', [name, phone, accountRef, address, id]);
  return findById(id);
}

/** Changing the password also bumps token_version, which signs out every other session. */
export async function updatePassword(id, passwordHash) {
  await pool.execute('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [passwordHash, id]);
  return findById(id);
}
