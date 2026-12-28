// End-to-end API tests against a real database. DB_NAME must end in "_test";
// its tables are emptied first. Run with `npm test` (see README).
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { pool } from '../src/config/db.js';
import * as users from '../src/models/user.model.js';
import { hashPassword } from '../src/services/auth.service.js';

const app = createApp();
const PASSWORD = 'Test-password-1';
const as = (token) => ({ Authorization: `Bearer ${token}` });
const get = (url, token) => request(app).get(url).set(as(token));
const send = (method, url, token, body) => request(app)[method](url).set(as(token)).send(body);
const complaint = (extra = {}) => ({
  consumerName: 'Ada Test', accountRef: 'ACC-1', location: '1 Test Street', area: 'Northgate', category: 'power_outage',
  description: 'No supply since this morning.', incidentAt: new Date(Date.now() - 3_600_000).toISOString(), ...extra,
});
let ada; let ben; let admin; let mine; let mineId; let team;

before(async () => {
  assert.match(env.db.database, /_test$/, 'Refusing to run: DB_NAME must end in "_test".');
  for (const table of ['contact_messages', 'status_history', 'complaint_assignments', 'complaints', 'maintenance_teams', 'users']) await pool.query(`DELETE FROM ${table}`);
  await users.create({ name: 'Admin', email: 'admin@example.com', passwordHash: await hashPassword(PASSWORD), role: 'admin' });
});
after(() => pool.end());

test('registers consumers, hashes passwords and ignores a requested role', async () => {
  const a = await request(app).post('/api/auth/register').send({ name: 'Ada', email: 'Ada@Example.com', password: PASSWORD, role: 'admin' });
  assert.equal(a.status, 201);
  assert.equal(a.body.user.role, 'consumer');
  assert.equal(a.body.user.email, 'ada@example.com');
  assert.ok(!JSON.stringify(a.body).includes('$2'));
  ada = a.body.token;
  const [[row]] = await pool.query("SELECT password_hash FROM users WHERE email = 'ada@example.com'");
  assert.match(row.password_hash, /^\$2[aby]\$12\$/);
  ben = (await request(app).post('/api/auth/register').send({ name: 'Ben', email: 'ben@example.com', password: PASSWORD })).body.token;
  assert.equal((await request(app).post('/api/auth/register').send({ name: 'Ada', email: 'ada@example.com', password: PASSWORD })).status, 409);
  const weak = await request(app).post('/api/auth/register').send({ name: 'C', email: 'nope', password: 'short' });
  assert.equal(weak.status, 400);
  assert.deepEqual(Object.keys(weak.body.error.fields).sort(), ['email', 'name', 'password']);
});

test('signs in through the right door only', async () => {
  const login = (path, email, password = PASSWORD) => request(app).post(path).send({ email, password });
  assert.equal((await login('/api/auth/login', 'ada@example.com')).status, 200);
  assert.equal((await login('/api/auth/login', 'ada@example.com', 'wrong')).status, 401);
  assert.equal((await login('/api/auth/login', 'admin@example.com')).status, 401);
  assert.equal((await login('/api/auth/admin/login', 'ada@example.com')).status, 401);
  const ok = await login('/api/auth/admin/login', 'admin@example.com');
  assert.equal(ok.status, 200);
  admin = ok.body.token;
});

test('protects every private route', async () => {
  for (const url of ['/api/auth/me', '/api/complaints', '/api/admin/complaints', '/api/admin/analytics', '/api/admin/teams', '/api/admin/messages']) {
    assert.equal((await request(app).get(url)).status, 401, url);
    assert.equal((await get(url, 'not.a.token')).status, 401, url);
  }
  for (const url of ['/api/admin/complaints', '/api/admin/complaints/1', '/api/admin/analytics', '/api/admin/teams', '/api/admin/messages']) assert.equal((await get(url, ada)).status, 403, url);
  assert.equal((await send('patch', '/api/admin/complaints/1/status', ada, { status: 'resolved' })).status, 403);
  assert.equal((await get('/api/complaints', admin)).status, 403);
});

test('saves a complaint and shows it to its owner only', async () => {
  const res = await send('post', '/api/complaints', ada, complaint({ status: 'resolved', userId: 999 }));
  assert.equal(res.status, 201);
  mine = res.body.complaint;
  assert.match(mine.reference, /^GF-[2-9A-HJ-NP-Z]{8}$/);
  assert.equal(mine.status, 'submitted');
  assert.ok(Math.abs(new Date(mine.createdAt) - Date.now()) < 60_000, 'timestamps are UTC');
  const [[row]] = await pool.query('SELECT id, location FROM complaints WHERE reference = ?', [mine.reference]);
  assert.equal(row.location, '1 Test Street');
  mineId = row.id;

  assert.equal((await get(`/api/complaints/${mine.reference.toLowerCase()}`, ada)).body.complaint.history.length, 1);
  assert.equal((await get(`/api/complaints/${mine.reference}`, ben)).status, 404);
  assert.equal((await get('/api/complaints', ben)).body.total, 0);
  assert.equal((await get(`/api/complaints?userId=${mine.userId}`, ben)).body.total, 0);
  assert.equal((await get('/api/complaints', ada)).body.total, 1);
});

test('rejects invalid complaints', async () => {
  const bad = await send('post', '/api/complaints', ada, complaint({ category: 'aliens', description: 'x', incidentAt: new Date(Date.now() + 86_400_000).toISOString() }));
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['category', 'description', 'incidentAt']);
  assert.equal((await request(app).post('/api/complaints').set(as(ada)).set('Content-Type', 'application/json').send('{oops')).status, 400);
});

test('manages teams', async () => {
  const body = { name: 'Crew A', leadName: 'Lee Lead', phone: '+1 555 0100', area: 'Northgate', isActive: true };
  const res = await send('post', '/api/admin/teams', admin, body);
  assert.equal(res.status, 201);
  team = res.body.team;
  assert.equal((await send('post', '/api/admin/teams', admin, body)).status, 409);
  assert.equal((await send('put', `/api/admin/teams/${team.id}`, admin, { ...body, name: 'Crew One' })).body.team.name, 'Crew One');
  const spare = (await send('post', '/api/admin/teams', admin, { ...body, name: 'Spare', isActive: false })).body.team;
  assert.equal((await send('post', `/api/admin/complaints/${mineId}/assignments`, admin, { teamId: spare.id })).status, 400);
  assert.equal((await send('delete', `/api/admin/teams/${spare.id}`, admin)).status, 204);
});

test('moves a complaint through its life and records history', async () => {
  const status = (s, note) => send('patch', `/api/admin/complaints/${mineId}/status`, admin, { status: s, note });
  assert.equal((await status('resolved')).status, 409);
  assert.equal((await status('assigned')).status, 400);
  assert.equal((await status('rejected')).status, 400);
  assert.equal((await status('under_review')).status, 200);
  const assigned = await send('post', `/api/admin/complaints/${mineId}/assignments`, admin, { teamId: team.id, note: 'Bring a ladder.' });
  assert.equal(assigned.body.complaint.status, 'assigned');
  assert.equal(assigned.body.complaint.teamName, 'Crew One');
  assert.equal((await send('post', `/api/admin/complaints/${mineId}/assignments`, admin, { teamId: team.id })).status, 409);
  assert.equal((await get('/api/admin/teams', admin)).body.teams[0].openComplaints, 1);
  assert.equal((await send('put', `/api/admin/teams/${team.id}`, admin, { ...team, isActive: false })).status, 409);
  assert.equal((await send('delete', `/api/admin/teams/${team.id}`, admin)).status, 409);
  assert.equal((await status('in_progress')).status, 200);
  assert.ok((await status('resolved', 'Fuse replaced.')).body.complaint.resolvedAt);

  const seen = (await get(`/api/complaints/${mine.reference}`, ada)).body.complaint;
  assert.equal(seen.status, 'resolved');
  assert.deepEqual(seen.history.map((h) => h.toStatus), ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved']);
  assert.equal(seen.history.at(-1).note, 'Fuse replaced.');
  assert.ok(!('changedBy' in seen.history[0]));
  assert.equal((await status('in_progress')).body.complaint.resolvedAt, null);
  assert.equal((await status('resolved')).status, 200);
});

test('searches and filters complaints', async () => {
  const other = (await send('post', '/api/complaints', ben, complaint({ area: 'Harbour', category: 'transformer_fault' }))).body.complaint;
  const total = async (query) => (await get(`/api/admin/complaints?${query}`, admin)).body.total;
  assert.equal(await total(''), 2);
  assert.equal(await total(`reference=${other.reference.slice(3, 8)}`), 1);
  assert.equal(await total('area=harb'), 1);
  assert.equal(await total('area=%25'), 0);
  assert.equal(await total('category=transformer_fault&status=submitted'), 1);
  assert.equal(await total('status=pending'), 1);
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(await total(`from=${today}&to=${today}&tz=0`), 2);
  assert.equal(await total('to=2020-01-01'), 0);
  assert.equal((await get('/api/admin/complaints?from=2026-13-40', admin)).status, 400);
  assert.equal((await get('/api/admin/complaints?pageSize=1&page=2', admin)).body.items.length, 1);
});

test('computes analytics from the stored rows', async () => {
  await pool.query('UPDATE complaints SET created_at = DATE_SUB(resolved_at, INTERVAL 6 HOUR) WHERE id = ?', [mineId]);
  const { body } = await get('/api/admin/analytics?tz=-330', admin);
  assert.deepEqual(body.totals, { total: 2, pending: 1, assigned: 0, inProgress: 0, resolved: 1, rejected: 0 });
  assert.equal(body.resolution.avgHours, 6);
  assert.deepEqual(body.byArea.find((a) => a.area === 'Northgate'), { area: 'Northgate', total: 1, open: 0, resolved: 1, avgHours: 6 });
  assert.equal(body.resolutionSpread[1].count, 1);
  assert.equal(body.perDay.length, 30);
  assert.equal(body.perDay.reduce((n, d) => n + d.count, 0), 2);
});

test('updates the profile, and a password change signs out old sessions', async () => {
  const profile = await send('put', '/api/auth/me', ben, { name: 'Benedict', phone: '', accountRef: 'ACC-2', address: '2 Test Street', role: 'admin' });
  assert.equal(profile.body.user.name, 'Benedict');
  assert.equal(profile.body.user.phone, null);
  assert.equal(profile.body.user.role, 'consumer');
  assert.equal((await send('put', '/api/auth/me/password', ben, { currentPassword: 'nope', newPassword: 'New-password-2' })).status, 400);
  const changed = await send('put', '/api/auth/me/password', ben, { currentPassword: PASSWORD, newPassword: 'New-password-2' });
  assert.equal(changed.status, 200);
  assert.equal((await get('/api/auth/me', ben)).status, 401);
  assert.equal((await get('/api/auth/me', changed.body.token)).status, 200);
});

test('stores contact messages for administrators', async () => {
  assert.equal((await request(app).post('/api/contact').send({ name: 'Cat', email: 'cat@example.com', message: 'Hello, I have a question.' })).status, 201);
  const [message] = (await get('/api/admin/messages', admin)).body.messages;
  assert.equal(message.name, 'Cat');
  assert.equal((await send('patch', `/api/admin/messages/${message.id}`, admin, { handled: true })).status, 200);
  assert.ok((await get('/api/admin/messages', admin)).body.messages[0].handledAt);
});

test('limits repeated failed sign-ins and answers only allowed origins', async () => {
  let last;
  for (let i = 0; i < 12; i += 1) last = await request(app).post('/api/auth/login').send({ email: 'ada@example.com', password: 'wrong' });
  assert.equal(last.status, 429);
  assert.equal((await request(app).post('/api/auth/admin/login').send({ email: 'admin@example.com', password: PASSWORD })).status, 200, 'other accounts are unaffected');
  assert.deepEqual((await request(app).get('/api/ready')).body, { status: 'ok', database: 'ok' });
  assert.ok(!(await request(app).get('/api/health').set('Origin', 'https://evil.example')).headers['access-control-allow-origin']);
  assert.equal((await request(app).get('/api/health').set('Origin', env.corsOrigins[0])).headers['access-control-allow-origin'], env.corsOrigins[0]);
});
