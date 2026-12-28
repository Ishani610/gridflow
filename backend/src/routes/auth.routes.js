import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { schemas } from '../utils/validators.js';

export const authRoutes = (limits) => Router()
  .post('/register', limits.register, validate(schemas.register), auth.register)
  .post('/login', limits.login, validate(schemas.login), auth.loginConsumer)
  .post('/admin/login', limits.login, validate(schemas.login), auth.loginAdmin)
  .get('/me', authenticate, auth.me)
  .put('/me', authenticate, validate(schemas.profile), auth.updateProfile)
  .put('/me/password', limits.login, authenticate, validate(schemas.password), auth.changePassword);
