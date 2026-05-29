import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';

export const subjectService = {
  async list(schoolId: string, search?: string) {
    return prisma.subject.findMany({
      where: {
        schoolId,
        ...(search && { name: { contains: search } }),
      },
      orderBy: { name: 'asc' },
    });
  },

  async create(schoolId: string, data: { name: string; code?: string }) {
    const existing = await prisma.subject.findUnique({
      where: { schoolId_name: { schoolId, name: data.name.trim() } },
    });
    if (existing) throw new AppError(400, 'Subject already exists');

    return prisma.subject.create({
      data: { name: data.name.trim(), code: data.code?.trim() || null, schoolId },
    });
  },

  async remove(subjectId: string, schoolId: string) {
    const subject = await prisma.subject.findFirst({
      where: { id: subjectId, schoolId },
    });
    if (!subject) throw new AppError(404, 'Subject not found');

    const inUse = await prisma.schedulePeriod.count({ where: { subjectId } });
    if (inUse > 0) throw new AppError(400, 'Subject is in use by schedule periods and cannot be deleted');

    await prisma.subject.delete({ where: { id: subjectId } });
  },
};