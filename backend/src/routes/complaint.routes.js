import { Router } from 'express';
import * as complaints from '../controllers/complaint.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { schemas } from '../utils/validators.js';

/** Consumer routes. Everything here is limited to the caller's own complaints. */
export const complaintRoutes = () => Router()
  .use(authenticate, requireRole('consumer'))
  .post('/', validate(schemas.complaint), complaints.create)
  .get('/', validate(schemas.complaintQuery, 'query'), complaints.listMine)
  .get('/:reference', validate(schemas.reference, 'params'), complaints.getMine);
