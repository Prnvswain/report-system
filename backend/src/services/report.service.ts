import PDFDocument from 'pdfkit';
import { AttendanceStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';
import { notificationService } from './notification.service';

export const reportService = {
  async submit(
    teacherId: string,
    data: {
      classId: string;
      subjectId: string;
      schedulePeriodId?: string;
      topicCovered: string;
      description: string;
      homework?: string;
      attendance?: AttendanceStatus;
      attachmentUrl?: string;
      isCompleted?: boolean;
    }
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (data.schedulePeriodId) {
      const existing = await prisma.report.findFirst({
        where: {
          teacherId,
          schedulePeriodId: data.schedulePeriodId,
          reportDate: { gte: today },
        },
      });
      if (existing) {
        return prisma.report.update({
          where: { id: existing.id },
          data: {
            topicCovered: data.topicCovered,
            description: data.description,
            homework: data.homework,
            attendance: data.attendance || 'PRESENT',
            attachmentUrl: data.attachmentUrl,
            isCompleted: data.isCompleted ?? true,
          },
          include: { class: true, subject: true, schedulePeriod: true },
        });
      }
    }

    const report = await prisma.report.create({
      data: {
        teacherId,
        classId: data.classId,
        subjectId: data.subjectId,
        schedulePeriodId: data.schedulePeriodId,
        topicCovered: data.topicCovered,
        description: data.description,
        homework: data.homework,
        attendance: data.attendance || 'PRESENT',
        attachmentUrl: data.attachmentUrl,
        isCompleted: data.isCompleted ?? true,
        reportDate: new Date(),
      },
      include: { class: true, subject: true, schedulePeriod: true },
    });

    await notificationService.create(
      teacherId,
      'Report Submitted',
      `Your report for ${report.class.name} ${report.class.section} has been saved.`,
      'REPORT'
    );

    return report;
  },

  async getMyReports(teacherId: string, filters?: { startDate?: string; endDate?: string }) {
    return prisma.report.findMany({
      where: {
        teacherId,
        ...(filters?.startDate && {
          reportDate: {
            gte: new Date(filters.startDate),
            ...(filters.endDate && { lte: new Date(filters.endDate) }),
          },
        }),
      },
      include: { class: true, subject: true, schedulePeriod: true },
      orderBy: { reportDate: 'desc' },
    });
  },

  async listForSchool(
    schoolId: string,
    filters?: {
      teacherId?: string;
      classId?: string;
      subjectId?: string;
      startDate?: string;
      endDate?: string;
      search?: string;
    }
  ) {
    return prisma.report.findMany({
      where: {
        teacher: { schoolId },
        ...(filters?.teacherId && { teacherId: filters.teacherId }),
        ...(filters?.classId && { classId: filters.classId }),
        ...(filters?.subjectId && { subjectId: filters.subjectId }),
        ...(filters?.startDate && {
          reportDate: {
            gte: new Date(filters.startDate),
            ...(filters.endDate && { lte: new Date(filters.endDate) }),
          },
        }),
        ...(filters?.search && {
          OR: [
            { topicCovered: { contains: filters.search } },
            { description: { contains: filters.search } },
          ],
        }),
      },
      include: {
        teacher: true,
        class: true,
        subject: true,
        schedulePeriod: true,
      },
      orderBy: { reportDate: 'desc' },
    });
  },

  async exportCsv(schoolId: string, filters?: Parameters<typeof reportService.listForSchool>[1]) {
    const reports = await this.listForSchool(schoolId, filters);
    const headers = ['Date', 'Teacher', 'Class', 'Subject', 'Topic', 'Attendance', 'Homework'];
    const rows = reports.map((r) => [
      r.reportDate.toISOString().split('T')[0],
      r.teacher.name,
      `${r.class.name} ${r.class.section}`,
      r.subject.name,
      r.topicCovered,
      r.attendance,
      r.homework || '',
    ]);
    return [headers, ...rows].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  },

  async exportPdf(schoolId: string, filters?: Parameters<typeof reportService.listForSchool>[1]): Promise<Buffer> {
    const reports = await this.listForSchool(schoolId, filters);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('Teaching Reports Export', { align: 'center' });
      doc.moveDown();

      reports.forEach((r, i) => {
        if (i > 0) doc.moveDown();
        doc.fontSize(12).text(`${r.reportDate.toLocaleDateString()} - ${r.teacher.name}`);
        doc.fontSize(10).text(`Class: ${r.class.name} ${r.class.section} | Subject: ${r.subject.name}`);
        doc.text(`Topic: ${r.topicCovered}`);
        doc.text(`Attendance: ${r.attendance}`);
        doc.moveDown(0.5);
      });

      doc.end();
    });
  },
};
