// server/src/config/env.js
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_key_change_in_production_123',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
};
