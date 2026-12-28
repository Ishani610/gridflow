import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

const limiter = (limit, message, extra = {}) => rateLimit({
  windowMs: 15 * 60_000, limit, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: { message } }, ...extra,
});

export const createLimiters = () => ({
  api: limiter(600, 'Too many requests. Please wait a few minutes.'),
  // Counted per address and email. Successful sign-ins do not count.
  login: limiter(10, 'Too many failed sign-in attempts. Please try again in 15 minutes.', {
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase().slice(0, 190)}`,
  }),
  register: limiter(20, 'Too many registrations from this network. Please try again later.'),
  contact: limiter(5, 'Too many messages sent. Please try again later.'),
});
