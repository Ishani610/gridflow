import * as service from '../services/complaint.service.js';
import * as complaints from '../models/complaint.model.js';

// Consumer: always scoped to the signed-in user.
export const create = async (req, res) => res.status(201).json({ complaint: await service.submit(req.user, req.valid.body) });
export const listMine = async (req, res) => {
  const [result, counts] = await Promise.all([
    complaints.search({ ...req.valid.query, userId: req.user.id }), complaints.countsForUser(req.user.id),
  ]);
  res.json({ ...result, counts });
};
export const getMine = async (req, res) => res.json({ complaint: await service.getForConsumer(req.user.id, req.valid.params.reference) });

// Administrator
export const listAll = async (req, res) => res.json(await complaints.search(req.valid.query));
export const getOne = async (req, res) => res.json({ complaint: await service.getForAdmin(req.valid.params.id) });
export const updateStatus = async (req, res) => res.json({ complaint: await service.changeStatus(req.user, req.valid.params.id, req.valid.body) });
export const assign = async (req, res) => res.json({ complaint: await service.assignTeam(req.user, req.valid.params.id, req.valid.body) });
