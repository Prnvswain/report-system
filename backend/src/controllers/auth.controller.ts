import { Response } from 'express';
import { COOKIE_NAME } from '@trs/shared';
import { authService } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/auth';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator';

const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

export const authController = {
  register: asyncHandler(async (req, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, parsed.error.errors[0].message);

    const registerData = {
      email: parsed.data.email,
      password: parsed.data.password,
      name: parsed.data.name,
      role: parsed.data.role,
      schoolName: parsed.data.schoolName,
      subject: parsed.data.subject,
      phone: parsed.data.phone,
    };
    const result = await authService.register(registerData);
    res.cookie(COOKIE_NAME, result.token, cookieOptions);
    sendSuccess(res, result, 'Registration successful', 201);
  }),

  login: asyncHandler(async (req, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, parsed.error.errors[0].message);

    const result = await authService.login(parsed.data.email, parsed.data.password);
    res.cookie(COOKIE_NAME, result.token, cookieOptions);
    sendSuccess(res, result, 'Login successful');
  }),

  logout: asyncHandler(async (_req, res: Response) => {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    sendSuccess(res, null, 'Logged out');
  }),

  me: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    sendSuccess(res, user);
  }),

  forgotPassword: asyncHandler(async (req, res: Response) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, parsed.error.errors[0].message);

    await authService.forgotPassword(parsed.data.email);
    sendSuccess(res, null, 'If the email exists, a reset link has been sent');
  }),

  resetPassword: asyncHandler(async (req, res: Response) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, parsed.error.errors[0].message);

    await authService.resetPassword(parsed.data.token, parsed.data.password);
    sendSuccess(res, null, 'Password reset successful');
  }),

  verifyEmail: asyncHandler(async (req, res: Response) => {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, parsed.error.errors[0].message);

    await authService.verifyEmail(parsed.data.email, parsed.data.otp);
    sendSuccess(res, null, 'Email verified successfully');
  }),
};
