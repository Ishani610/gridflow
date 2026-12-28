import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import * as users from '../models/user.model.js';
import { forbidden, unauthorized } from '../utils/errors.js';

/** Verifies the JWT, then reloads the user so role and password changes apply at once. */
export async function authenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'], issuer: 'gridflow' });
  } catch {
    throw unauthorized('Your session has expired. Please sign in again.');
  }
  const user = await users.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.ver) throw unauthorized('Your session has expired. Please sign in again.');
  req.user = user;
  next();
}

export const requireRole = (role) => (req, _res, next) => {
  if (req.user?.role !== role) throw forbidden();
  next();
};
