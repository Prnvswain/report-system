import PDFDocument from 'pdfkit';
import { DailyReportStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/errors';
import { notificationService } from './notification.service';
import { fileStorageService } from './file-storage.service';
import { reportFileService } from './report-file.service';

export interface ReportEntryInput {
  classId: string;
  subjectId: string;
  description: string;
  isCompleted?: boolean;
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getSchoolAdminId(schoolId: string) {
  const admin = await prisma.user.findFirst({
    where: { schoolId, role: 'ADMIN', status: 'ACTIVE' },
    select: { id: true },
  });
  return admin?.id ?? null;
}

const entryInclude = {
  entries: {
    include: { class: true, subject: true },
    orderBy: { createdAt: 'asc' as const },
  },
  teacher: true,
  school: true,
};

export const reportService = {
  async getTeacherClasses(teacherId: string, schoolId: string) {
    return prisma.class.findMany({
      where: { schoolId },
      orderBy: [{ name: 'asc' }, { section: 'asc' }],
    });
  },

  async getTeacherSubjects(teacherId: string, schoolId: string) {
    return prisma.subject.findMany({
      where: { schoolId },
      orderBy: { name: 'asc' },
    });
  },

  async getTodayDraft(teacherId: string) {
    const reportDate = startOfDay();
    return prisma.dailyReport.findUnique({
      where: { teacherId_reportDate: { teacherId, reportDate } },
      include: entryInclude,
    });
  },

  async saveDraft(
    teacherId: string,
    schoolId: string,
    entries: ReportEntryInput[],
    reportDateInput?: string
  ) {
    const reportDate = reportDateInput ? startOfDay(new Date(reportDateInput)) : startOfDay();
    const adminId = await getSchoolAdminId(schoolId);

    const existing = await prisma.dailyReport.findUnique({
      where: { teacherId_reportDate: { teacherId, reportDate } },
    });

    if (existing?.status === 'SUBMITTED') {
      throw new AppError(400, 'Report already submitted for this date');
    }

    const report = existing
      ? await prisma.dailyReport.update({
          where: { id: existing.id },
          data: { adminId, status: 'DRAFT' },
        })
      : await prisma.dailyReport.create({
          data: {
            teacherId,
            schoolId,
            adminId,
            reportDate,
            status: 'DRAFT',
          },
        });

    await prisma.reportEntry.deleteMany({ where: { reportId: report.id } });

    if (entries.length > 0) {
      await prisma.reportEntry.createMany({
        data: entries.map((e) => ({
          reportId: report.id,
          classId: e.classId,
          subjectId: e.subjectId,
          description: e.description,
          isCompleted: e.isCompleted ?? false,
        })),
      });
    }

    return prisma.dailyReport.findUnique({
      where: { id: report.id },
      include: entryInclude,
    });
  },

  async submit(
    teacherId: string,
    schoolId: string,
    entries: ReportEntryInput[],
    reportDateInput?: string
  ) {
    if (!entries.length) {
      throw new AppError(400, 'At least one report entry is required');
    }

    const reportDate = reportDateInput ? startOfDay(new Date(reportDateInput)) : startOfDay();
    const adminId = await getSchoolAdminId(schoolId);
    const submittedAt = new Date();

    const existing = await prisma.dailyReport.findUnique({
      where: { teacherId_reportDate: { teacherId, reportDate } },
    });

    let reportId: string;

    if (existing) {
      if (existing.status === 'SUBMITTED') {
        throw new AppError(400, 'Report already submitted for this date');
      }
      await prisma.dailyReport.update({
        where: { id: existing.id },
        data: { adminId, status: 'SUBMITTED', submittedAt },
      });
      reportId = existing.id;
      await prisma.reportEntry.deleteMany({ where: { reportId } });
    } else {
      const created = await prisma.dailyReport.create({
        data: {
          teacherId,
          schoolId,
          adminId,
          reportDate,
          status: 'SUBMITTED',
          submittedAt,
        },
      });
      reportId = created.id;
    }

    await prisma.reportEntry.createMany({
      data: entries.map((e) => ({
        reportId,
        classId: e.classId,
        subjectId: e.subjectId,
        description: e.description,
        isCompleted: e.isCompleted ?? false,
      })),
    });

    const fullReport = await prisma.dailyReport.findUniqueOrThrow({
      where: { id: reportId },
      include: entryInclude,
    });

    const csvContent = reportFileService.generateCsv(fullReport);
    const pdfBuffer = await reportFileService.generatePdf(fullReport);

    await fileStorageService.saveReportFile(reportId, 'csv', csvContent);
    await fileStorageService.saveReportFile(reportId, 'pdf', pdfBuffer);

    const csvFileUrl = fileStorageService.getDownloadUrl(reportId, 'csv');
    const pdfFileUrl = fileStorageService.getDownloadUrl(reportId, 'pdf');

    const report = await prisma.dailyReport.update({
      where: { id: reportId },
      data: { csvFileUrl, pdfFileUrl },
      include: entryInclude,
    });

    await notificationService.create(
      teacherId,
      'Report Submitted',
      `Your daily report for ${report.reportDate.toLocaleDateString()} has been submitted.`,
      'REPORT'
    );

    return report;
  },

  async getMyReports(
    teacherId: string,
    filters?: { startDate?: string; endDate?: string; page?: number; limit?: number }
  ) {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      teacherId,
      status: 'SUBMITTED' as DailyReportStatus,
      ...(filters?.startDate && {
        reportDate: {
          gte: startOfDay(new Date(filters.startDate)),
          ...(filters.endDate && { lte: startOfDay(new Date(filters.endDate)) }),
        },
      }),
    };

    const [items, total] = await Promise.all([
      prisma.dailyReport.findMany({
        where,
        include: {
          entries: { include: { class: true, subject: true } },
        },
        orderBy: { reportDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.dailyReport.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async listForSchool(
    schoolId: string,
    filters?: {
      teacherName?: string;
      date?: string;
      classId?: string;
      subjectId?: string;
      page?: number;
      limit?: number;
    }
  ) {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      schoolId,
      status: 'SUBMITTED' as DailyReportStatus,
      ...(filters?.date && { reportDate: startOfDay(new Date(filters.date)) }),
      ...(filters?.teacherName && {
        teacher: { name: { contains: filters.teacherName } },
      }),
      ...(filters?.classId && {
        entries: { some: { classId: filters.classId } },
      }),
      ...(filters?.subjectId && {
        entries: { some: { subjectId: filters.subjectId } },
      }),
    };

    const [items, total] = await Promise.all([
      prisma.dailyReport.findMany({
        where,
        include: {
          teacher: true,
          entries: { include: { class: true, subject: true } },
        },
        orderBy: { submittedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.dailyReport.count({ where }),
    ]);

    const reports = items.map((r) => ({
      id: r.id,
      teacherName: r.teacher.name,
      reportDate: r.reportDate,
      submittedAt: r.submittedAt,
      totalEntries: r.entries.length,
      status: r.status,
      csvFileUrl: r.csvFileUrl,
      pdfFileUrl: r.pdfFileUrl,
    }));

    return { items: reports, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getById(reportId: string, schoolId: string) {
    const report = await prisma.dailyReport.findFirst({
      where: { id: reportId, schoolId },
      include: entryInclude,
    });
    if (!report) throw new AppError(404, 'Report not found');
    return report;
  },

  async getByIdForTeacher(reportId: string, teacherId: string) {
    const report = await prisma.dailyReport.findFirst({
      where: { id: reportId, teacherId },
      include: entryInclude,
    });
    if (!report) throw new AppError(404, 'Report not found');
    return report;
  },

  async downloadFile(reportId: string, schoolId: string, ext: 'csv' | 'pdf') {
    const report = await this.getById(reportId, schoolId);
    if (report.status !== 'SUBMITTED') {
      throw new AppError(400, 'Report not yet submitted');
    }

    const exists = await fileStorageService.fileExists(reportId, ext);
    if (!exists) {
      const fullReport = await prisma.dailyReport.findUniqueOrThrow({
        where: { id: reportId },
        include: entryInclude,
      });
      if (ext === 'csv') {
        const csv = reportFileService.generateCsv(fullReport);
        await fileStorageService.saveReportFile(reportId, 'csv', csv);
        return { buffer: Buffer.from(csv, 'utf-8'), mimeType: 'text/csv', filename: `report-${reportId}.csv` };
      }
      const pdf = await reportFileService.generatePdf(fullReport);
      await fileStorageService.saveReportFile(reportId, 'pdf', pdf);
      return { buffer: pdf, mimeType: 'application/pdf', filename: `report-${reportId}.pdf` };
    }

    const buffer = await fileStorageService.readReportFile(reportId, ext);
    return {
      buffer,
      mimeType: ext === 'csv' ? 'text/csv' : 'application/pdf',
      filename: `report-${reportId}.${ext}`,
    };
  },

  async exportCsv(
    schoolId: string,
    filters?: {
      teacherName?: string;
      date?: string;
      classId?: string;
      subjectId?: string;
    }
  ) {
    const { items } = await this.listForSchool(schoolId, { ...filters, page: 1, limit: 10000 });
    const reportIds = items.map((r) => r.id);
    const reports = await prisma.dailyReport.findMany({
      where: { id: { in: reportIds } },
      include: entryInclude,
      orderBy: { submittedAt: 'desc' },
    });

    const headers = ['Teacher', 'Class', 'Subject', 'Description', 'Date'];
    const rows: string[][] = [];
    for (const report of reports) {
      const dateStr = report.reportDate.toISOString().split('T')[0];
      for (const e of report.entries) {
        rows.push([
          report.teacher.name,
          `${e.class.name} ${e.class.section}`,
          e.subject.name,
          e.description,
          dateStr,
        ]);
      }
    }
    return [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  },

  async exportPdf(
    schoolId: string,
    filters?: {
      teacherName?: string;
      date?: string;
      classId?: string;
      subjectId?: string;
    }
  ): Promise<Buffer> {
    const { items } = await this.listForSchool(schoolId, { ...filters, page: 1, limit: 10000 });
    const reportIds = items.map((r) => r.id);
    const reports = await prisma.dailyReport.findMany({
      where: { id: { in: reportIds } },
      include: entryInclude,
      orderBy: { submittedAt: 'desc' },
    });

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
        r.entries.forEach((e) => {
          doc.fontSize(10).text(
            `  ${e.class.name} ${e.class.section} | ${e.subject.name}: ${e.description.slice(0, 80)}${e.description.length > 80 ? '...' : ''}`
          );
        });
        doc.moveDown(0.5);
      });

      doc.end();
    });
  },
};
