// server/src/services/authService.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';
import { config } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  /**
   * Generates a signed JWT bearer token.
   */
  static generateToken(user) {
    return jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: user.role,
      },
      config.JWT_SECRET,
      { expiresIn: '24h' }
    );
  }

  /**
   * Registers a new user (CITIZEN, OFFICER, or ADMIN).
   */
  static async register({ fullName, email, password, role = 'CITIZEN' }) {
    logger.info(`Attempting user registration for email: ${email}`);

    // Check duplicate
    const existing = await UserModel.findByEmail(email);
    if (existing) {
      throw new AppError(`A user with email '${email}' already exists. Please log in instead.`, 409);
    }

    // Hash password with 12 salt rounds
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await UserModel.create({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      role,
    });

    const token = this.generateToken(user);
    logger.info(`User registered successfully: ${user.email} (Role: ${user.role})`);

    return {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  /**
   * Authenticates user and issues JWT.
   */
  static async login({ email, password }) {
    logger.info(`Attempting login for email: ${email}`);

    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = this.generateToken(user);
    logger.info(`Login successful for: ${user.email}`);

    return {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Retrieves profile by user ID.
   */
  static async getProfile(userId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }

    return {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
