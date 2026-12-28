import { pool } from '../config/db.js';

const SELECT = `SELECT t.id, t.name, t.lead_name AS leadName, t.phone, t.area, t.is_active = 1 AS isActive,
  t.created_at AS createdAt, t.updated_at AS updatedAt,
  (SELECT COUNT(*) FROM complaint_assignments a JOIN complaints c ON c.id = a.complaint_id
    WHERE a.team_id = t.id AND a.ended_at IS NULL AND c.status IN ('assigned','in_progress')) AS openComplaints
  FROM maintenance_teams t`;
const shape = (row) => row && { ...row, isActive: Boolean(row.isActive) };

export async function list() {
  const [rows] = await pool.query(`${SELECT} ORDER BY t.is_active DESC, t.name`);
  return rows.map(shape);
}

export async function findById(id) {
  const [rows] = await pool.execute(`${SELECT} WHERE t.id = ?`, [id]);
  return shape(rows[0]) ?? null;
}

export async function create({ name, leadName, phone, area, isActive }) {
  const [result] = await pool.execute(
    'INSERT INTO maintenance_teams (name, lead_name, phone, area, is_active) VALUES (?, ?, ?, ?, ?)',
    [name, leadName, phone, area, isActive ? 1 : 0],
  );
  return findById(result.insertId);
}

export async function update(id, { name, leadName, phone, area, isActive }) {
  await pool.execute(
    'UPDATE maintenance_teams SET name = ?, lead_name = ?, phone = ?, area = ?, is_active = ? WHERE id = ?',
    [name, leadName, phone, area, isActive ? 1 : 0, id],
  );
  return findById(id);
}

export async function hasAssignments(id) {
  const [rows] = await pool.execute('SELECT 1 FROM complaint_assignments WHERE team_id = ? LIMIT 1', [id]);
  return rows.length > 0;
}

export const remove = (id) => pool.execute('DELETE FROM maintenance_teams WHERE id = ?', [id]);
