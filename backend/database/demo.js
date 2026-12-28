// Fills an empty, non-production database with clearly fictional sample records,
// so the dashboards have something to show while you develop.
import { randomInt } from 'node:crypto';
import { env } from '../src/config/env.js';
import { pool, transaction } from '../src/config/db.js';
import { hashPassword } from '../src/services/auth.service.js';

const HOUR = 3_600_000;
const TEAMS = [
  ['North Line Crew', 'R. Alder', '+1 555 0101', 'Northgate'], ['Harbour Response', 'M. Quill', '+1 555 0102', 'Harbour District'],
  ['Transformer Unit', 'S. Vance', '+1 555 0103', 'All areas'], ['Old Town Crew', 'J. Marsh', '+1 555 0104', 'Old Town'],
];
const AREAS = ['Northgate', 'Northgate', 'Northgate', 'Harbour District', 'Harbour District', 'Old Town', 'Old Town', 'Mill Road', 'Westfield'];
const PROBLEMS = {
  power_outage: 'The whole building lost supply and has not come back.',
  voltage_fluctuation: 'Lights dim and brighten every few minutes, and the fridge keeps cutting out.',
  transformer_fault: 'The transformer at the corner is humming loudly and gave off sparks.',
  damaged_equipment: 'A service cable is hanging low over the pavement after the wind.',
  other: 'The street cabinet door is open and the wiring is exposed.',
};
const PATHS = {
  submitted: ['submitted'], under_review: ['submitted', 'under_review'], assigned: ['submitted', 'under_review', 'assigned'],
  in_progress: ['submitted', 'under_review', 'assigned', 'in_progress'], resolved: ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved'],
  rejected: ['submitted', 'under_review', 'rejected'],
};
const pick = (list) => list[randomInt(list.length)];

try {
  if (env.isProduction) throw new Error('Sample data is disabled when NODE_ENV=production.');
  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM complaints');
  if (count) throw new Error('This database already has complaints, so no sample data was added.');
  const [[admin]] = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (!admin) throw new Error('Create the administrator first with `npm run db:seed`.');
  const password = process.env.DEMO_PASSWORD;
  if (!password) throw new Error('Set DEMO_PASSWORD to choose the sample consumer password.');
  const passwordHash = await hashPassword(password);

  await transaction(async (conn) => {
    const consumer = { name: 'Sample Consumer' };
    [{ insertId: consumer.id }] = await conn.execute(
      'INSERT INTO users (name, email, phone, account_ref, password_hash) VALUES (?, ?, ?, ?, ?)',
      [consumer.name, 'consumer@example.com', '+1 555 0100', 'ACC-10001', passwordHash]);
    const teamIds = [];
    for (const team of TEAMS) teamIds.push((await conn.execute('INSERT INTO maintenance_teams (name, lead_name, phone, area) VALUES (?, ?, ?, ?)', team))[0].insertId);
    for (let i = 0; i < 48; i += 1) {
      const category = pick(['power_outage', 'power_outage', 'power_outage', 'voltage_fluctuation', 'voltage_fluctuation', 'transformer_fault', 'damaged_equipment', 'other']);
      const status = i < 26 ? 'resolved' : pick(['submitted', 'under_review', 'assigned', 'in_progress', 'in_progress', 'rejected']);
      const start = Date.now() - (status === 'resolved' ? randomInt(5 * 24, 29 * 24) : randomInt(2, 96)) * HOUR;
      const path = PATHS[status];
      const total = (status === 'resolved' ? randomInt(2, 90) : 1) * HOUR;
      const at = (step) => new Date(start + (total * step) / Math.max(1, path.length - 1));
      const [{ insertId: id }] = await conn.execute(
        `INSERT INTO complaints (reference, user_id, consumer_name, account_ref, location, area, category, description, incident_at, status, resolved_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`GF-DEMX${1000 + i}`, consumer.id, consumer.name, 'ACC-10001', `${randomInt(1, 200)} Sample Street`, pick(AREAS), category, PROBLEMS[category],
          new Date(start - HOUR), status, status === 'resolved' ? at(path.length - 1) : null, new Date(start)]);
      for (const [step, to] of path.entries()) {
        await conn.execute('INSERT INTO status_history (complaint_id, from_status, to_status, note, changed_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [id, path[step - 1] ?? null, to, to === 'rejected' ? 'Sample record: duplicate report.' : null, step ? admin.id : consumer.id, at(step)]);
      }
      const step = path.indexOf('assigned');
      if (step > 0) await conn.execute('INSERT INTO complaint_assignments (complaint_id, team_id, assigned_by, assigned_at) VALUES (?, ?, ?, ?)', [id, pick(teamIds), admin.id, at(step)]);
    }
  });
  console.log('Sample data added. Consumer sign-in: consumer@example.com with your DEMO_PASSWORD.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
