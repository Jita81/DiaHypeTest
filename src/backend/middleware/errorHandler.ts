import { Request, Response, NextFunction } from 'express';
import { ApiError, ValidationError } from '../utils/errors';

/**
 * Global Error Handler Middleware
 * Centralizes error handling and response formatting
 */

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  // Handle custom API errors
  if (error instanceof ApiError) {
    res.status(error.status).json({
      success: false,
      error: error.message,
      details: error instanceof ValidationError ? error.details : undefined,
      timestamp: new Date(),
    });
    return;
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: Object.values((error as any).errors).map((err: any) => ({
        field: err.path,
        message: err.message,
      })),
      timestamp: new Date(),
    });
    return;
  }

  // Handle Mongoose duplicate key errors
  if (error.name === 'MongoServerError' && (error as any).code === 11000) {
    const field = Object.keys((error as any).keyPattern)[0];
    res.status(409).json({
      success: false,
      error: `${field} already exists`,
      timestamp: new Date(),
    });
    return;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      error: 'Invalid authentication token',
      timestamp: new Date(),
    });
    return;
  }

  // Handle unknown errors
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined,
    timestamp: new Date(),
  });
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
    timestamp: new Date(),
  });
};

/**
 * Async Route Handler Wrapper
 * Catches errors in async route handlers
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
