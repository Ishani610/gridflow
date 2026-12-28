import { pool } from '../config/db.js';
import * as messages from '../models/message.model.js';
import * as analytics from '../services/analytics.service.js';
import { notFound } from '../utils/errors.js';

export const ready = async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'ok' });
};
export const overview = async (req, res) => {
  const tz = Number.parseInt(req.query.tz, 10);
  res.json(await analytics.overview(Math.abs(tz) <= 840 ? tz : 0));
};
export const sendMessage = async (req, res) => {
  await messages.create(req.valid.body);
  res.status(201).json({ received: true });
};
export const listMessages = async (_req, res) => res.json({ messages: await messages.list() });
export const markMessage = async (req, res) => {
  if (!(await messages.setHandled(req.valid.params.id, req.valid.body.handled))) throw notFound('Message not found.');
  res.json({ ok: true });
};
