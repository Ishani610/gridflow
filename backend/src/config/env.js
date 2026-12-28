import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}. See backend/.env.example.`);
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters long.');

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 4000,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  // How many proxies sit in front of the API, so rate limits see the visitor's own address.
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  corsOrigins: (process.env.CORS_ORIGIN || (isProduction ? '' : 'http://localhost:5173'))
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
  db: {
    host: required('DB_HOST'),
    port: Number(process.env.DB_PORT) || 3306,
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    database: required('DB_NAME'),
    ssl: process.env.DB_SSL === 'true',
  },
};

if (isProduction && env.corsOrigins.length === 0) {
  throw new Error('CORS_ORIGIN must be set in production to the deployed frontend URL.');
}

const { ssl, database, ...server } = env.db;

/** mysql2 options shared by the pool and the setup script. */
export const serverOptions = {
  ...server,
  ssl: ssl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  // MySQL 8 needs this for password sign-in without TLS. Only safe on this machine.
  allowPublicKeyRetrieval: !ssl && ['localhost', '127.0.0.1', '::1'].includes(server.host),
};
