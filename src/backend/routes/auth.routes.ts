import { Router } from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  registerValidation,
  loginValidation,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { runValidation } from '../middleware/validation';
import { authLimiter } from '../middleware/rateLimiter';

/**
 * Authentication Routes
 * /api/v1/auth
 */

const router = Router();

// Public routes
router.post(
  '/register',
  authLimiter,
  runValidation(registerValidation),
  asyncHandler(register)
);

router.post(
  '/login',
  authLimiter,
  runValidation(loginValidation),
  asyncHandler(login)
);

// Protected routes
router.get('/profile', authenticate, asyncHandler(getProfile));
router.put('/profile', authenticate, asyncHandler(updateProfile));

export default router;
