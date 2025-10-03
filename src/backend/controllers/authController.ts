import { Response } from 'express';
import { body } from 'express-validator';
import { UserModel } from '../models/User';
import { UserPreferencesModel } from '../models/UserPreferences';
import { AuthRequest, generateToken } from '../middleware/auth';
import { ApiError, AuthenticationError, ConflictError } from '../utils/errors';
import { AuthResponse, UserRegistration, UserLogin } from '../../shared/types';

/**
 * Authentication Controller
 * Handles user registration, login, and profile management
 */

/**
 * Validation rules for registration
 */
export const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('name').trim().isLength({ min: 2 }).withMessage('Name is required'),
];

/**
 * Validation rules for login
 */
export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * Register new user
 */
export const register = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password, name }: UserRegistration = req.body;

  // Check if user already exists
  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  // Create user
  const user = await UserModel.create({
    email,
    password,
    name,
  });

  // Create default user preferences
  await UserPreferencesModel.create({
    userId: user._id,
    dietaryRestrictions: [],
    measurementSystem: 'metric',
    language: 'en',
    timezone: 'UTC',
    notifications: {
      email: true,
      reminders: true,
    },
  });

  // Generate token
  const token = generateToken({
    id: user._id.toString(),
    email: user.email,
    name: user.name,
  });

  const response: AuthResponse = {
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  };

  res.status(201).json({
    success: true,
    data: response,
    timestamp: new Date(),
  });
};

/**
 * Login user
 */
export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password }: UserLogin = req.body;

  // Find user with password field
  const user = await UserModel.findOne({ email }).select('+password');
  
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate token
  const token = generateToken({
    id: user._id.toString(),
    email: user.email,
    name: user.name,
  });

  const response: AuthResponse = {
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  };

  res.status(200).json({
    success: true,
    data: response,
    timestamp: new Date(),
  });
};

/**
 * Get current user profile
 */
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const user = await UserModel.findById(req.user.id);
  
  if (!user) {
    throw new AuthenticationError('User not found');
  }

  res.status(200).json({
    success: true,
    data: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    timestamp: new Date(),
  });
};

/**
 * Update user profile
 */
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const { name } = req.body;

  const user = await UserModel.findByIdAndUpdate(
    req.user.id,
    { name },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    timestamp: new Date(),
  });
};
