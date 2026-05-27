import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';

export const classService = {
  async list(schoolId: string, search?: string) {
    return prisma.class.findMany({
      where: {
        schoolId,
        ...(search && {
          OR: [
            { name: { contains: search } },
            { section: { contains: search } },
          ],
        }),
      },
      include: {
        teachers: { include: { teacherProfile: { include: { user: true } } } },
        classSubjects: { include: { subject: true } },
        _count: { select: { reports: true } },
      },
      orderBy: { name: 'asc' },
    });
  },

  async create(
    schoolId: string,
    data: { name: string; section: string; subjectIds?: string[]; teacherProfileId?: string }
  ) {
    const cls = await prisma.class.create({
      data: {
        name: data.name,
        section: data.section,
        schoolId,
        ...(data.subjectIds?.length && {
          classSubjects: {
            create: data.subjectIds.map((subjectId) => ({ subjectId })),
          },
        }),
        ...(data.teacherProfileId && {
          teachers: { create: { teacherProfileId: data.teacherProfileId } },
        }),
      },
      include: {
        classSubjects: { include: { subject: true } },
        teachers: { include: { teacherProfile: { include: { user: true } } } },
      },
    });
    return cls;
  },

  async getById(classId: string, schoolId: string) {
    const cls = await prisma.class.findFirst({
      where: { id: classId, schoolId },
      include: {
        classSubjects: { include: { subject: true } },
        teachers: { include: { teacherProfile: { include: { user: true } } } },
        reports: { take: 20, orderBy: { createdAt: 'desc' }, include: { teacher: true, subject: true } },
      },
    });
    if (!cls) throw new AppError(404, 'Class not found');
    return cls;
  },

  async update(
    classId: string,
    schoolId: string,
    data: { name?: string; section?: string; subjectIds?: string[]; teacherProfileId?: string }
  ) {
    await this.getById(classId, schoolId);

    if (data.subjectIds) {
      await prisma.classSubject.deleteMany({ where: { classId } });
      await prisma.classSubject.createMany({
        data: data.subjectIds.map((subjectId) => ({ classId, subjectId })),
      });
    }

    return prisma.class.update({
      where: { id: classId },
      data: { name: data.name, section: data.section },
      include: {
        classSubjects: { include: { subject: true } },
        teachers: { include: { teacherProfile: { include: { user: true } } } },
      },
    });
  },

  async remove(classId: string, schoolId: string) {
    await this.getById(classId, schoolId);
    await prisma.class.delete({ where: { id: classId } });
  },

  async listSubjects(schoolId: string) {
    return prisma.subject.findMany({ where: { schoolId }, orderBy: { name: 'asc' } });
  },

  async createSubject(schoolId: string, name: string, code?: string) {
    return prisma.subject.create({ data: { name, code, schoolId } });
  },
};
