// Creates the first administrator from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.
// If the administrator exists, nothing changes unless --reset-password is given.
import { pool } from '../src/config/db.js';
import * as users from '../src/models/user.model.js';
import { hashPassword } from '../src/services/auth.service.js';
import { schemas } from '../src/utils/validators.js';

try {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('ADMIN_EMAIL and ADMIN_PASSWORD are not set, so no administrator was created.');
  } else {
    const parsed = schemas.register.safeParse({ name: ADMIN_NAME || 'GridFlow Administrator', email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(' '));
    if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
    const { name, email, password } = parsed.data;
    const existing = await users.findCredentials('email', email);
    if (!existing) {
      await users.create({ name, email, passwordHash: await hashPassword(password), role: 'admin' });
      console.log('Administrator created.');
    } else if (existing.role !== 'admin') {
      throw new Error('ADMIN_EMAIL already belongs to a consumer account. Use a different address.');
    } else if (process.argv.includes('--reset-password')) {
      await users.updatePassword(existing.id, await hashPassword(password));
      console.log('Administrator password reset.');
    } else {
      console.log('Administrator already exists. Nothing changed.');
    }
  }
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
