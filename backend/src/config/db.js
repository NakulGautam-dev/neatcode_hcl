// server/src/config/db.js
import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

let isConnected = false;

export async function connectDB() {
  if (!config.MONGO_URI) {
    logger.warn('No MONGO_URI provided in environment. Running with in-memory persistence fallback.');
    return false;
  }

  try {
    const conn = await mongoose.connect(config.MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    isConnected = true;
    logger.info(`MongoDB connected successfully to host: ${conn.connection.host}`);
    return true;
  } catch (error) {
    logger.warn(`MongoDB connection failed: ${error.message}. Running with in-memory fallback.`);
    isConnected = false;
    return false;
  }
}

export function isDbConnected() {
  return isConnected;
}
