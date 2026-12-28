import { badRequest } from '../utils/errors.js';

/** Validates one part of the request and stores the parsed value on req.valid. */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) fields[issue.path.join('.') || 'form'] ??= issue.message;
    throw badRequest('Please check the highlighted fields.', fields);
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};
