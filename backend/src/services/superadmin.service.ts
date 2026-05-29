import { prisma } from '../lib/prisma';

export const superAdminService = {
  async getPlatformStats() {
    const [schools, admins, teachers, reports, subscriptions] = await Promise.all([
      prisma.school.count(),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.user.count({ where: { role: 'TEACHER' } }),
      prisma.dailyReport.count({ where: { status: 'SUBMITTED' } }),
      prisma.subscription.findMany({ include: { school: true } }),
    ]);

    const revenue = subscriptions
      .filter((s) => s.status === 'ACTIVE')
      .reduce((sum, s) => sum + s.amount, 0);

    const planBreakdown = subscriptions.reduce(
      (acc, s) => {
        acc[s.plan] = (acc[s.plan] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      schools,
      admins,
      teachers,
      reports,
      revenue,
      planBreakdown,
      subscriptions,
    };
  },

  async getAllSchools() {
    return prisma.school.findMany({
      include: {
        _count: { select: { users: true, classes: true, adminProfiles: true } },
        subscriptions: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getAllAdmins() {
    return prisma.user.findMany({
      where: { role: 'ADMIN' },
      include: { school: true, adminProfile: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getAllTeachers() {
    return prisma.user.findMany({
      where: { role: 'TEACHER' },
      include: { school: true, teacherProfile: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getSchoolById(schoolId: string) {
    return prisma.school.findUnique({
      where: { id: schoolId },
      include: {
        _count: { select: { classes: true, users: true, adminProfiles: true } },
        users: {
          where: { role: 'TEACHER' },
          select: {
            id: true,
            name: true,
            email: true,
            status: true,
            _count: { select: { reports: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        adminProfiles: {
          include: { user: { select: { id: true, name: true, email: true, status: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  },

  async getAdminById(adminId: string) {
    const admin = await prisma.user.findFirst({
      where: { id: adminId, role: 'ADMIN' },
      include: {
        school: {
          include: {
            users: {
              where: { role: 'TEACHER' },
              include: {
                reports: {
                  include: { class: true, subject: true },
                  orderBy: { reportDate: 'desc' },
                  take: 10,
                },
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });

    if (!admin) return null;

    const teachers = (admin.school?.users || []).map((teacher) => ({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      status: teacher.status,
      reportCount: teacher.reports.length,
      recentReports: teacher.reports,
    }));

    return {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      status: admin.status,
      school: admin.school ? { id: admin.school.id, name: admin.school.name } : null,
      teachers,
    };
  },
};
