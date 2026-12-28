import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import * as users from '../models/user.model.js';
import { badRequest, conflict, unauthorized } from '../utils/errors.js';

const ROUNDS = 12;
// Compared against when no account matches, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

export const publicUser = ({ id, name, email, phone, accountRef, address, role, createdAt }) =>
  ({ id, name, email, phone, accountRef, address, role, createdAt });

const session = (user) => ({
  token: jwt.sign({ ver: user.tokenVersion, role: user.role }, env.jwtSecret, {
    subject: String(user.id), expiresIn: env.jwtExpiresIn, issuer: 'gridflow', algorithm: 'HS256',
  }),
  user: publicUser(user),
});

export async function register({ password, ...details }) {
  const taken = () => conflict('An account with this email already exists.', { email: 'This email is already registered.' });
  if (await users.findCredentials('email', details.email)) throw taken();
  try {
    // The role is never read from the request.
    return session(await users.create({ ...details, passwordHash: await hashPassword(password), role: 'consumer' }));
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw taken();
    throw error;
  }
}

export async function login({ email, password }, role) {
  const user = await users.findCredentials('email', email);
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches || user.role !== role) throw unauthorized('Incorrect email or password.');
  return session(user);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await users.findCredentials('id', userId);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw badRequest('Your current password is incorrect.', { currentPassword: 'This password is incorrect.' });
  }
  return session(await users.updatePassword(userId, await hashPassword(newPassword)));
}
