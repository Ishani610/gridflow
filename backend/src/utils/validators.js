import { z } from 'zod';
import { CATEGORIES, STATUSES } from '../config/constants.js';

const text = (label, min, max) =>
  z.string({ error: `${label} is required.` }).trim()
    .min(min, min === 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`);
const email = z.string({ error: 'Email is required.' }).trim().toLowerCase().max(190).pipe(z.email('Enter a valid email address.'));
const phone = z.string({ error: 'Phone is required.' }).trim().regex(/^\+?[0-9][0-9 ()-]{5,18}$/, 'Enter a valid phone number.');
const optional = (schema) => z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), schema.nullish()).transform((v) => v ?? null);
// bcrypt only reads the first 72 bytes of a password.
const newPassword = z.string({ error: 'Password is required.' })
  .min(8, 'Password must be at least 8 characters.')
  .refine((v) => Buffer.byteLength(v) <= 72, 'Password is too long.')
  .refine((v) => /[A-Za-z]/.test(v) && /[0-9]/.test(v), 'Password must include a letter and a number.');
const accountRef = text('Account reference', 3, 40).regex(/^[A-Za-z0-9][A-Za-z0-9 /-]*$/, 'Use letters, numbers, spaces, hyphens or slashes.');
const id = z.coerce.number().int().positive();
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-01-31.')
  .refine((v) => { const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v); }, 'Enter a real date.');
const blankAsMissing = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

export const schemas = {
  id: z.object({ id }),
  reference: z.object({ reference: z.string().trim().toUpperCase().regex(/^GF-[0-9A-Z]{8}$/, 'Complaint IDs look like GF-7K2M9QXA.') }),
  register: z.object({ name: text('Name', 2, 100), email, phone: optional(phone), accountRef: optional(accountRef), password: newPassword }),
  login: z.object({ email, password: z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200) }),
  profile: z.object({ name: text('Name', 2, 100), phone: optional(phone), accountRef: optional(accountRef), address: optional(text('Address', 3, 255)) }),
  password: z.object({ currentPassword: z.string({ error: 'Enter your current password.' }).min(1, 'Enter your current password.').max(200), newPassword }),
  complaint: z.object({
    consumerName: text('Consumer name', 2, 100),
    accountRef,
    location: text('Location', 3, 255),
    area: text('Area or locality', 2, 100).transform((v) => v.replace(/\s+/g, ' ')),
    category: z.enum(CATEGORIES, { error: 'Choose a category.' }),
    description: text('Description', 10, 2000),
    incidentAt: z.iso.datetime({ offset: true, error: 'Enter the date and time of the incident.' })
      .transform((v) => new Date(v))
      .refine((d) => d.getTime() <= Date.now() + 5 * 60_000, 'The incident cannot be in the future.')
      .refine((d) => d.getTime() >= Date.now() - 366 * 86_400_000, 'The incident must be within the last year.'),
  }),
  complaintQuery: z.object({
    reference: blankAsMissing(z.string().trim().max(20)),
    area: blankAsMissing(z.string().trim().max(100)),
    category: blankAsMissing(z.enum(CATEGORIES)),
    status: blankAsMissing(z.enum([...STATUSES, 'pending'])),
    from: blankAsMissing(day),
    to: blankAsMissing(day),
    tz: blankAsMissing(z.coerce.number().int().min(-840).max(840)),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  }).refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], error: 'The end date must not be before the start date.' }),
  status: z.object({ status: z.enum(STATUSES, { error: 'Choose a status.' }), note: optional(text('Note', 1, 500)) }),
  assignment: z.object({ teamId: id, note: optional(text('Note', 1, 500)) }),
  team: z.object({ name: text('Team name', 2, 100), leadName: text('Team lead', 2, 100), phone, area: text('Area covered', 2, 100), isActive: z.boolean().default(true) }),
  contact: z.object({ name: text('Name', 2, 100), email, message: text('Message', 10, 2000) }),
  handled: z.object({ handled: z.boolean() }),
};
