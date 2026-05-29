import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const analyticsController = {
  getDashboard: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schoolId = req.user!.schoolId!;

    const [teachers, classes, reports, schedules, recentReports] = await Promise.all([
      prisma.user.count({ where: { schoolId, role: 'TEACHER', status: 'ACTIVE' } }),
      prisma.class.count({ where: { schoolId } }),
      prisma.dailyReport.count({ where: { schoolId, status: 'SUBMITTED' } }),
      prisma.schedule.count({ where: { schoolId, isActive: true } }),
      prisma.dailyReport.findMany({
        where: { schoolId, status: 'SUBMITTED' },
        include: {
          teacher: true,
          entries: { include: { class: true, subject: true }, take: 1 },
        },
        orderBy: { submittedAt: 'desc' },
        take: 5,
      }),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayReports = await prisma.dailyReport.count({
      where: { schoolId, status: 'SUBMITTED', reportDate: { gte: today } },
    });

    sendSuccess(res, {
      teachers,
      classes,
      reports,
      schedules,
      todayReports,
      recentReports,
    });
  }),
};
