import { createApp } from './app.js';
import { pool } from './config/db.js';
import { env } from './config/env.js';

const server = createApp().listen(env.port, '0.0.0.0', () => console.log(`GridFlow API listening on port ${env.port}`));

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.close(async () => { await pool.end(); process.exit(0); }));
}
