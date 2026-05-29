import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { emailService } from '../emails/resend';
import { AppError } from '../utils/errors';

export const teacherService = {
  generatePassword() {
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const bytes = crypto.randomBytes(8);
    return Array.from(bytes, (b) => charset[b % charset.length]).join('');
  },
// backend/src/services/teacher.service.ts
// Add this method inside teacherService object, after the create() method:

async bulkCreate(
  schoolId: string,
  teachers: Array<{ name: string; email: string; phone?: string }>
) {
  const results: { success: boolean; email: string; name: string; error?: string }[] = [];

  for (const data of teachers) {
    try {
      if (!data.name || !data.email) {
        results.push({ success: false, email: data.email || '', name: data.name || '', error: 'Name and email are required' });
        continue;
      }

      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        results.push({ success: false, email: data.email, name: data.name, error: 'Email already exists' });
        continue;
      }

      const generatedPassword = this.generatePassword();
      const hashed = await bcrypt.hash(generatedPassword, 12);

      await prisma.user.create({
        data: {
          email: data.email,
          password: hashed,
          name: data.name,
          role: 'TEACHER',
          schoolId,
          phone: data.phone,
          status: UserStatus.PENDING,
          emailVerified: true,
          teacherProfile: { create: {} },
        },
      });

      await emailService.sendTeacherCredentials(data.email, data.name, generatedPassword);
      results.push({ success: true, email: data.email, name: data.name });
    } catch (error: any) {
      results.push({ success: false, email: data.email || '', name: data.name || '', error: error.message || 'Failed' });
    }
  }

  return results;
},
  async list(schoolId: string, search?: string) {
    const where = {
      schoolId,
      role: 'TEACHER' as const,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ],
      }),
    };

    return prisma.user.findMany({
      where,
      include: { teacherProfile: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  async create(
    schoolId: string,
    data: {
      name: string;
      email: string;
      subject?: string;
      phone?: string;
      profilePhoto?: string;
    }
  ) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError(400, 'Email already exists');

    const generatedPassword = this.generatePassword();
    const hashed = await bcrypt.hash(generatedPassword, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
        role: 'TEACHER',
        schoolId,
        phone: data.phone,
        profilePhoto: data.profilePhoto,
        status: UserStatus.PENDING,
        emailVerified: true,
        teacherProfile: { create: { subject: data.subject } },
      },
      include: { teacherProfile: true },
    });

    try {
      await emailService.sendTeacherCredentials(data.email, data.name, generatedPassword);
      return user;
    } catch (error) {
      await prisma.user.delete({ where: { id: user.id } });
      throw new AppError(500, 'Teacher created failed because credentials email could not be sent');
    }
  },

  async approve(teacherId: string, schoolId: string) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
    });
    if (!user) throw new AppError(404, 'Teacher not found');

    const updated = await prisma.user.update({
      where: { id: teacherId },
      data: { status: UserStatus.ACTIVE },
      include: { teacherProfile: true },
    });

    await emailService.sendTeacherApproval(user.email, user.name);
    return updated;
  },

  async disable(teacherId: string, schoolId: string) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
    });
    if (!user) throw new AppError(404, 'Teacher not found');

    return prisma.user.update({
      where: { id: teacherId },
      data: { status: UserStatus.DISABLED },
      include: { teacherProfile: true },
    });
  },

  async enable(teacherId: string, schoolId: string) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
    });
    if (!user) throw new AppError(404, 'Teacher not found');

    return prisma.user.update({
      where: { id: teacherId },
      data: { status: UserStatus.ACTIVE },
      include: { teacherProfile: true },
    });
  },

  async getById(teacherId: string, schoolId: string) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
      include: {
        teacherProfile: true,
        reports: { include: { class: true, subject: true }, take: 10, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!user) throw new AppError(404, 'Teacher not found');
    return user;
  },

  async update(
    teacherId: string,
    schoolId: string,
    data: Partial<{ name: string; subject: string; phone: string; profilePhoto: string }>
  ) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
      include: { teacherProfile: true },
    });
    if (!user) throw new AppError(404, 'Teacher not found');

    return prisma.user.update({
      where: { id: teacherId },
      data: {
        name: data.name,
        phone: data.phone,
        profilePhoto: data.profilePhoto,
        teacherProfile: data.subject
          ? { update: { subject: data.subject } }
          : undefined,
      },
      include: { teacherProfile: true },
    });
  },

  async remove(teacherId: string, schoolId: string) {
    const user = await prisma.user.findFirst({
      where: { id: teacherId, schoolId, role: 'TEACHER' },
    });
    if (!user) throw new AppError(404, 'Teacher not found');
    await prisma.user.delete({ where: { id: teacherId } });
  },
};
