const { createAuthService } = require('./auth.service');
const { users, refreshTokens, otps } = require('./auth.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');
const { validateBody } = require('../../shared/middleware/validation');
const { z } = require('zod');

const authService = createAuthService({ users, refreshTokens, otps });

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Valid email required'),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Valid phone required').optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email required'),
    password: z.string().min(1, 'Password required'),
  }),
});

const otpSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email required'),
    otp: z.string().length(6, 'OTP must be 6 digits'),
  }),
});

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token required'),
  }),
});

const forgotSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email required'),
  }),
});

const resetSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email required'),
    otp: z.string().length(6, 'OTP must be 6 digits'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.validated.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const result = await authService.verifyOtp(req.validated.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.validated.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const result = await authService.refresh(req.validated.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError('Refresh token required', 400, 'MISSING_REFRESH_TOKEN');
    }
    const result = await authService.logout({ refreshToken });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.validated.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.validated.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await authService.me(req.user.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register: [validateBody(registerSchema), register],
  verifyOtp: [validateBody(otpSchema), verifyOtp],
  login: [validateBody(loginSchema), login],
  refresh: [validateBody(refreshSchema), refresh],
  logout,
  forgotPassword: [validateBody(forgotSchema), forgotPassword],
  resetPassword: [validateBody(resetSchema), resetPassword],
  me,
};