import { randomInt } from 'node:crypto';
import { transaction } from '../config/db.js';
import { ASSIGNABLE, TRANSITIONS } from '../config/constants.js';
import * as complaints from '../models/complaint.model.js';
import * as teams from '../models/team.model.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O or 1/I
const newReference = () => `GF-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

export async function submit(user, input) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const id = await transaction(async (conn) => {
        const complaintId = await complaints.insert(conn, { ...input, userId: user.id, reference: newReference() });
        await complaints.addHistory(conn, { complaintId, from: null, to: 'submitted', note: null, userId: user.id });
        return complaintId;
      });
      return complaints.findOne('id', id);
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 5) throw error;
    }
  }
}

/** Consumers get their own complaint or a 404, so other people's IDs are never confirmed. */
export async function getForConsumer(userId, reference) {
  const complaint = await complaints.findOne('reference', reference);
  if (!complaint || complaint.userId !== userId) throw notFound('We could not find that complaint in your account.');
  const history = await complaints.history(complaint.id);
  // Staff names stay internal.
  return { ...complaint, history: history.map(({ changedBy, changedByRole, ...entry }) => entry) };
}

export async function getForAdmin(id) {
  const complaint = await complaints.findOne('id', id);
  if (!complaint) throw notFound('Complaint not found.');
  const [history, assignments] = await Promise.all([complaints.history(id), complaints.assignments(id)]);
  return { ...complaint, history, assignments, nextStatuses: TRANSITIONS[complaint.status], canAssign: ASSIGNABLE.includes(complaint.status) };
}

export async function changeStatus(admin, id, { status, note }) {
  await transaction(async (conn) => {
    const complaint = await complaints.lock(conn, id);
    if (!complaint) throw notFound('Complaint not found.');
    if (status === 'assigned') throw badRequest('Choose a maintenance team to mark a complaint as assigned.');
    if (!TRANSITIONS[complaint.status].includes(status)) {
      throw conflict(`A complaint that is ${complaint.status.replace('_', ' ')} cannot be moved to ${status.replace('_', ' ')}.`);
    }
    if (status === 'rejected' && !note) throw badRequest('Give the consumer a reason for the rejection.', { note: 'A reason is required.' });
    await complaints.setStatus(conn, id, status);
    // Going back to review, or rejecting, releases the team.
    if (status === 'under_review' || status === 'rejected') await complaints.endAssignment(conn, id);
    await complaints.addHistory(conn, { complaintId: id, from: complaint.status, to: status, note, userId: admin.id });
  });
  return getForAdmin(id);
}

export async function assignTeam(admin, id, { teamId, note }) {
  const team = await teams.findById(teamId);
  if (!team) throw notFound('Maintenance team not found.');
  if (!team.isActive) throw badRequest('This team is inactive. Choose an active team.');
  await transaction(async (conn) => {
    const complaint = await complaints.lock(conn, id);
    if (!complaint) throw notFound('Complaint not found.');
    if (!ASSIGNABLE.includes(complaint.status)) throw conflict('Reopen this complaint before assigning a team.');
    if ((await complaints.currentTeam(conn, id))?.id === teamId) throw conflict(`${team.name} is already assigned.`);
    await complaints.endAssignment(conn, id);
    await complaints.addAssignment(conn, { complaintId: id, teamId, userId: admin.id, note });
    // Swapping teams mid-repair keeps the complaint in progress.
    const next = complaint.status === 'in_progress' ? 'in_progress' : 'assigned';
    await complaints.setStatus(conn, id, next);
    await complaints.addHistory(conn, {
      complaintId: id, from: complaint.status, to: next, note: `Assigned to ${team.name}.${note ? ` ${note}` : ''}`.slice(0, 500), userId: admin.id,
    });
  });
  return getForAdmin(id);
}
