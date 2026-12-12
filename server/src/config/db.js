import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDbStatus() {
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
}

export async function connectDB() {
  if (!env.mongodbUri) {
    console.warn(
      '[DB] MONGODB_URI is not set in backend/.env. Server running without an active database connection.'
    );
    return null;
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[DB] MongoDB connected: ${connection.connection.host}`);
  return connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[DB] MongoDB disconnected cleanly.');
  }
}
