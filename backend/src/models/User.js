// server/src/models/User.js
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';

const UserSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['CITIZEN', 'OFFICER', 'ADMIN'],
      default: 'CITIZEN',
      index: true,
    },
  },
  { timestamps: true }
);

const MongooseUser = mongoose.model('User', UserSchema);

// In-memory store fallback for zero-dependency local testing
const inMemoryUsers = new Map();

export const UserModel = {
  async create(data) {
    if (isDbConnected()) {
      return await MongooseUser.create(data);
    }
    const record = {
      _id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryUsers.set(data.email.toLowerCase(), record);
    return record;
  },

  async findByEmail(email) {
    if (!email) return null;
    if (isDbConnected()) {
      return await MongooseUser.findOne({ email: email.toLowerCase() });
    }
    return inMemoryUsers.get(email.toLowerCase()) || null;
  },

  async findById(id) {
    if (isDbConnected()) {
      return await MongooseUser.findById(id);
    }
    for (const user of inMemoryUsers.values()) {
      if (user._id === id) return user;
    }
    return null;
  },

  async findAll() {
    if (isDbConnected()) {
      return await MongooseUser.find().select('-passwordHash');
    }
    return Array.from(inMemoryUsers.values()).map(({ passwordHash, ...safe }) => safe);
  },
};
