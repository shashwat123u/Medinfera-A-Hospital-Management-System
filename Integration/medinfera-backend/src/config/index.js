require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  apiVersion: process.env.API_VERSION || 'v1',

  db: {
    url: process.env.DATABASE_URL,
  },

  fractureAiUrl: process.env.FRACTURE_AI_URL || 'http://127.0.0.1:5001',
  fractureAiApiKey: process.env.FRACTURE_AI_API_KEY || '',
  noShowAiUrl: process.env.NO_SHOW_AI_URL || 'http://127.0.0.1:5002',
  noShowAiApiKey: process.env.NO_SHOW_AI_API_KEY || '',
  noShowAiTimeoutMs: parseInt(process.env.NO_SHOW_AI_TIMEOUT_MS, 10) || 5000,

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'change_this_access_secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'change_this_refresh_secret',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },

  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
  },

  log: {
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || 'logs',
  },

  socket: {
    corsOrigins: (process.env.SOCKET_CORS_ORIGINS || 'http://localhost:3000').split(','),
  },

  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || '',
    password: process.env.SUPER_ADMIN_PASSWORD || '',
    firstName: process.env.SUPER_ADMIN_FIRST_NAME || 'Super',
    lastName: process.env.SUPER_ADMIN_LAST_NAME || 'Admin',
  },
};

module.exports = config;
