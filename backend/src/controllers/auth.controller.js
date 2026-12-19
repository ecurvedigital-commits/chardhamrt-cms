import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import AdminUser from '../models/AdminUser.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';
import { validatePasswordStrength } from '../utils/passwordPolicy.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  }),
});

function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpires,
  });

  res.cookie('cdrt_token', token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await AdminUser.findOne({ email: email.toLowerCase().trim() });

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.isLocked()) {
    const minsLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    throw new AppError(
      `Account temporarily locked due to repeated failed attempts. Try again in ${minsLeft} minute(s).`,
      423
    );
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    throw new AppError('Invalid email or password.', 401);
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  setAuthCookie(res, user._id);

  return ok(
    res,
    {
      user: {
        id: user._id,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: user.lastLoginAt,
      },
    },
    'Logged in successfully'
  );
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('cdrt_token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProd ? 'strict' : 'lax',
    path: '/',
  });
  return ok(res, null, 'Logged out successfully');
});

export const me = asyncHandler(async (req, res) => {
  return ok(res, {
    user: {
      id: req.user._id,
      email: req.user.email,
      mustChangePassword: req.user.mustChangePassword,
      lastLoginAt: req.user.lastLoginAt,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  const user = await AdminUser.findById(req.user._id);

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new AppError(strength.reason, 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();

  return ok(
    res,
    {
      user: {
        id: user._id,
        email: user.email,
        mustChangePassword: false,
      },
    },
    'Password updated successfully'
  );
});
