import bcrypt from 'bcryptjs';
import { UserStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { emailService } from '../emails/resend';
import { AppError } from '../utils/errors';

export const teacherService = {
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
      password: string;
      subject?: string;
      phone?: string;
      profilePhoto?: string;
    }
  ) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError(400, 'Email already exists');

    const hashed = await bcrypt.hash(data.password, 12);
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

    await emailService.sendWelcome(data.email, data.name);
    return user;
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
