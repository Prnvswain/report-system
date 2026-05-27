import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Role, UserStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { signToken } from '../utils/jwt';
import { emailService } from '../emails/resend';
import { env } from '../config/env';
import { AppError } from '../utils/errors';
import type { AuthUser } from '@trs/shared';

const toAuthUser = (user: {
  id: string;
  email: string;
  name: string;
  role: Role;
  schoolId: string | null;
  status: UserStatus;
  profilePhoto: string | null;
}): AuthUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  schoolId: user.schoolId,
  status: user.status,
  profilePhoto: user.profilePhoto,
});

export const authService = {
  async register(data: {
    email: string;
    password: string;
    name: string;
    role: 'ADMIN' | 'TEACHER';
    schoolName?: string;
    subject?: string;
    phone?: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError(400, 'Email already registered');

    const hashed = await bcrypt.hash(data.password, 12);
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

    let schoolId: string | undefined;

    if (data.role === 'ADMIN') {
      const school = await prisma.school.create({
        data: {
          name: data.schoolName || `${data.name}'s School`,
          email: data.email,
        },
      });
      schoolId = school.id;

      await prisma.subscription.create({
        data: {
          schoolId: school.id,
          plan: 'BASIC',
          status: 'TRIAL',
          billingCycle: 'MONTHLY',
          amount: 0,
        },
      });
    }

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
        role: data.role,
        schoolId,
        phone: data.phone,
        status: data.role === 'ADMIN' ? UserStatus.ACTIVE : UserStatus.PENDING,
        emailVerified: false,
        otpCode: otp,
        otpExpiry,
      },
    });

    if (data.role === 'ADMIN' && schoolId) {
      await prisma.adminProfile.create({
        data: { userId: user.id, schoolId },
      });
    }

    if (data.role === 'TEACHER') {
      await prisma.teacherProfile.create({
        data: { userId: user.id, subject: data.subject },
      });
    }

    await emailService.sendVerification(data.email, data.name, otp);
    await emailService.sendWelcome(data.email, data.name);

    const authUser = toAuthUser(user);
    const token = signToken(authUser);
    return { user: authUser, token };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError(401, 'Invalid credentials');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError(401, 'Invalid credentials');

    if (user.status === UserStatus.DISABLED) {
      throw new AppError(403, 'Account has been disabled');
    }

    if (user.role === Role.TEACHER && user.status === UserStatus.PENDING) {
      throw new AppError(403, 'Account pending admin approval');
    }

    const authUser = toAuthUser(user);
    const token = signToken(authUser);
    return { user: authUser, token };
  },

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return;

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await emailService.sendPasswordReset(email, user.name, resetUrl);
  },

  async resetPassword(token: string, password: string) {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });
    if (!user) throw new AppError(400, 'Invalid or expired reset token');

    const hashed = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetTokenExpiry: null },
    });
  },

  async verifyEmail(email: string, otp: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError(404, 'User not found');
    if (user.otpCode !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      throw new AppError(400, 'Invalid or expired OTP');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, otpCode: null, otpExpiry: null },
    });
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError(404, 'User not found');
    return toAuthUser(user);
  },
};
