import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../utils/apiResponse.js';
import AdminUser from '../models/AdminUser.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.cdrt_token;
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Invalid or expired session. Please log in again.', 401);
  }

  const user = await AdminUser.findById(decoded.sub).select('-passwordHash');
  if (!user || !user.isActive) {
    throw new AppError('Account not found or inactive.', 401);
  }

  req.user = user;
  next();
});

export const requirePasswordChanged = (req, res, next) => {
  if (req.user?.mustChangePassword) {
    return next(
      new AppError(
        'You must change your default password before accessing admin resources.',
        403
      )
    );
  }
  next();
};
