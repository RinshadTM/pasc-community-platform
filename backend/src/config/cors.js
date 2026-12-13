import { env } from './env.js';

export const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, server-to-server, mobile apps) and configured origins
    if (!origin) return callback(null, true);
    if (env.clientOrigins.includes(origin) || env.clientOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error(`CORS origin not allowed: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
