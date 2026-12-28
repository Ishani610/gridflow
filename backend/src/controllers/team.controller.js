import * as teams from '../models/team.model.js';
import { conflict, notFound } from '../utils/errors.js';

const withUniqueName = async (work) => {
  try {
    return await work();
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw conflict('A team with this name already exists.', { name: 'This name is taken.' });
    throw error;
  }
};
const mustExist = async (id) => {
  const team = await teams.findById(id);
  if (!team) throw notFound('Maintenance team not found.');
  return team;
};

export const list = async (_req, res) => res.json({ teams: await teams.list() });
export const create = async (req, res) => res.status(201).json({ team: await withUniqueName(() => teams.create(req.valid.body)) });
export const update = async (req, res) => {
  const { id } = req.valid.params;
  const team = await mustExist(id);
  if (!req.valid.body.isActive && team.openComplaints > 0) {
    throw conflict('Reassign this team\'s open complaints before making it inactive.');
  }
  res.json({ team: await withUniqueName(() => teams.update(id, req.valid.body)) });
};
export const remove = async (req, res) => {
  const { id } = req.valid.params;
  await mustExist(id);
  if (await teams.hasAssignments(id)) throw conflict('This team has complaint records, so it cannot be deleted. Make it inactive instead.');
  await teams.remove(id);
  res.status(204).end();
};
