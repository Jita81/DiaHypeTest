import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { ValidationError } from '../utils/errors';

/**
 * Validation Middleware
 * Processes validation results from express-validator
 */

/**
 * Middleware to check validation results
 */
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const details = errors.array().map((error) => ({
      field: (error as any).path || (error as any).param,
      message: error.msg,
      value: (error as any).value,
    }));

    throw new ValidationError('Validation failed', details);
  }

  next();
};

/**
 * Run validation chains
 */
export const runValidation = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));
    validate(req, res, next);
  };
};
