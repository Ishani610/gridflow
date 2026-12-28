import { pool } from '../config/db.js';

const SELECT = `SELECT c.id, c.reference, c.user_id AS userId, c.consumer_name AS consumerName, c.account_ref AS accountRef,
  c.location, c.area, c.category, c.description, c.incident_at AS incidentAt, c.status, c.resolved_at AS resolvedAt,
  c.created_at AS createdAt, c.updated_at AS updatedAt, t.id AS teamId, t.name AS teamName
  FROM complaints c
  LEFT JOIN complaint_assignments a ON a.complaint_id = c.id AND a.ended_at IS NULL
  LEFT JOIN maintenance_teams t ON t.id = a.team_id`;

const likeEscape = (value) => value.replace(/[\\%_]/g, '\\$&');

function buildWhere(filters) {
  const clauses = [];
  const params = [];
  const add = (sql, ...values) => { clauses.push(sql); params.push(...values); };
  if (filters.userId) add('c.user_id = ?', filters.userId);
  if (filters.reference) add('c.reference LIKE ?', `%${likeEscape(filters.reference.toUpperCase())}%`);
  if (filters.area) add('c.area LIKE ?', `%${likeEscape(filters.area)}%`);
  if (filters.category) add('c.category = ?', filters.category);
  if (filters.status === 'pending') add("c.status IN ('submitted','under_review')");
  else if (filters.status) add('c.status = ?', filters.status);
  // tz is the browser's getTimezoneOffset(), so a day means the viewer's day.
  const dayStart = (day, plus) => new Date(Date.parse(`${day}T00:00:00Z`) + (filters.tz ?? 0) * 60_000 + plus * 86_400_000);
  if (filters.from) add('c.created_at >= ?', dayStart(filters.from, 0));
  if (filters.to) add('c.created_at < ?', dayStart(filters.to, 1));
  return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}

export async function search(filters) {
  const { where, params } = buildWhere(filters);
  const { page, pageSize } = filters;
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM complaints c ${where}`, params);
  const [items] = await pool.query(`${SELECT} ${where} ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`, [...params, pageSize, (page - 1) * pageSize]);
  return { items, total, page, pageSize };
}

export async function findOne(column, value) {
  const [rows] = await pool.execute(`${SELECT} WHERE c.${column === 'reference' ? 'reference' : 'id'} = ?`, [value]);
  return rows[0] ?? null;
}

export async function history(complaintId) {
  const [rows] = await pool.execute(
    `SELECT h.id, h.from_status AS fromStatus, h.to_status AS toStatus, h.note, h.created_at AS createdAt,
      u.name AS changedBy, u.role AS changedByRole
     FROM status_history h JOIN users u ON u.id = h.changed_by WHERE h.complaint_id = ? ORDER BY h.created_at, h.id`, [complaintId]);
  return rows;
}

export async function assignments(complaintId) {
  const [rows] = await pool.execute(
    `SELECT a.id, a.team_id AS teamId, t.name AS teamName, a.note, a.assigned_at AS assignedAt, a.ended_at AS endedAt, u.name AS assignedBy
     FROM complaint_assignments a JOIN maintenance_teams t ON t.id = a.team_id JOIN users u ON u.id = a.assigned_by
     WHERE a.complaint_id = ? ORDER BY a.assigned_at, a.id`, [complaintId]);
  return rows;
}

export async function countsForUser(userId) {
  const [rows] = await pool.execute('SELECT status, COUNT(*) AS count FROM complaints WHERE user_id = ? GROUP BY status', [userId]);
  return rows;
}

// The functions below run inside a transaction and take its connection.

export async function insert(conn, c) {
  const [result] = await conn.execute(
    `INSERT INTO complaints (reference, user_id, consumer_name, account_ref, location, area, category, description, incident_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [c.reference, c.userId, c.consumerName, c.accountRef, c.location, c.area, c.category, c.description, c.incidentAt],
  );
  return result.insertId;
}

export async function lock(conn, id) {
  const [rows] = await conn.execute('SELECT id, status FROM complaints WHERE id = ? FOR UPDATE', [id]);
  return rows[0] ?? null;
}

export async function currentTeam(conn, complaintId) {
  const [rows] = await conn.execute(
    `SELECT t.id, t.name FROM complaint_assignments a JOIN maintenance_teams t ON t.id = a.team_id
     WHERE a.complaint_id = ? AND a.ended_at IS NULL`, [complaintId]);
  return rows[0] ?? null;
}

export async function setStatus(conn, id, status) {
  await conn.execute('UPDATE complaints SET status = ?, resolved_at = IF(? = \'resolved\', CURRENT_TIMESTAMP, NULL) WHERE id = ?', [status, status, id]);
}

export async function addHistory(conn, { complaintId, from, to, note, userId }) {
  await conn.execute('INSERT INTO status_history (complaint_id, from_status, to_status, note, changed_by) VALUES (?, ?, ?, ?, ?)', [complaintId, from, to, note, userId]);
}

export async function endAssignment(conn, complaintId) {
  await conn.execute('UPDATE complaint_assignments SET ended_at = CURRENT_TIMESTAMP WHERE complaint_id = ? AND ended_at IS NULL', [complaintId]);
}

export async function addAssignment(conn, { complaintId, teamId, userId, note }) {
  await conn.execute('INSERT INTO complaint_assignments (complaint_id, team_id, assigned_by, note) VALUES (?, ?, ?, ?)', [complaintId, teamId, userId, note]);
}
