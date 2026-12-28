import * as auth from '../services/auth.service.js';
import * as users from '../models/user.model.js';

export const register = async (req, res) => res.status(201).json(await auth.register(req.valid.body));
export const loginConsumer = async (req, res) => res.json(await auth.login(req.valid.body, 'consumer'));
export const loginAdmin = async (req, res) => res.json(await auth.login(req.valid.body, 'admin'));
export const me = (req, res) => res.json({ user: auth.publicUser(req.user) });
export const updateProfile = async (req, res) => res.json({ user: auth.publicUser(await users.updateProfile(req.user.id, req.valid.body)) });
export const changePassword = async (req, res) => res.json(await auth.changePassword(req.user.id, req.valid.body));
