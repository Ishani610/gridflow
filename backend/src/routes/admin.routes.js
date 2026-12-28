import { Router } from 'express';
import * as complaints from '../controllers/complaint.controller.js';
import * as misc from '../controllers/misc.controller.js';
import * as teams from '../controllers/team.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { schemas } from '../utils/validators.js';

const byId = validate(schemas.id, 'params');

/** Administrator routes. The guard on the first line covers every route below it. */
export const adminRoutes = () => Router()
  .use(authenticate, requireRole('admin'))
  .get('/analytics', misc.overview)
  .get('/complaints', validate(schemas.complaintQuery, 'query'), complaints.listAll)
  .get('/complaints/:id', byId, complaints.getOne)
  .patch('/complaints/:id/status', byId, validate(schemas.status), complaints.updateStatus)
  .post('/complaints/:id/assignments', byId, validate(schemas.assignment), complaints.assign)
  .get('/teams', teams.list)
  .post('/teams', validate(schemas.team), teams.create)
  .put('/teams/:id', byId, validate(schemas.team), teams.update)
  .delete('/teams/:id', byId, teams.remove)
  .get('/messages', misc.listMessages)
  .patch('/messages/:id', byId, validate(schemas.handled), misc.markMessage);
