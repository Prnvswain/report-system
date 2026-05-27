import { DayOfWeek } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import * as XLSX from 'xlsx';
import { prisma } from '../lib/prisma';
import { emailService } from '../emails/resend';
import { AppError } from '../utils/errors';

const DAY_MAP: Record<string, DayOfWeek> = {
  monday: 'MONDAY',
  tuesday: 'TUESDAY',
  wednesday: 'WEDNESDAY',
  thursday: 'THURSDAY',
  friday: 'FRIDAY',
  saturday: 'SATURDAY',
  sunday: 'SUNDAY',
};

interface PeriodInput {
  day: DayOfWeek;
  periodNumber: number;
  startTime: string;
  endTime: string;
  classId: string;
  subjectId: string;
  teacherProfileId: string;
}

export const scheduleService = {
  async list(schoolId: string) {
    return prisma.schedule.findMany({
      where: { schoolId },
      include: { _count: { select: { periods: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getActive(schoolId: string) {
    return prisma.schedule.findFirst({
      where: { schoolId, isActive: true },
      include: {
        periods: {
          include: {
            class: true,
            subject: true,
            teacherProfile: { include: { user: true } },
          },
          orderBy: [{ day: 'asc' }, { periodNumber: 'asc' }],
        },
      },
    });
  },

  async getTodayForTeacher(teacherUserId: string) {
    const profile = await prisma.teacherProfile.findUnique({
      where: { userId: teacherUserId },
    });
    if (!profile) throw new AppError(404, 'Teacher profile not found');

    const days: DayOfWeek[] = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const today = days[new Date().getDay()];

    const periods = await prisma.schedulePeriod.findMany({
      where: { teacherProfileId: profile.id, day: today },
      include: {
        class: true,
        subject: true,
        schedule: true,
        reports: {
          where: {
            reportDate: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
              lt: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
        },
      },
      orderBy: { periodNumber: 'asc' },
    });

    return periods;
  },

  detectConflicts(periods: PeriodInput[]) {
    const conflicts: string[] = [];
    const teacherSlots = new Map<string, Set<string>>();
    const classSlots = new Map<string, Set<string>>();

    for (const p of periods) {
      const key = `${p.day}-${p.periodNumber}`;
      const teacherKey = `${p.teacherProfileId}-${key}`;
      const classKey = `${p.classId}-${key}`;

      if (!teacherSlots.has(p.teacherProfileId)) teacherSlots.set(p.teacherProfileId, new Set());
      if (!classSlots.has(p.classId)) classSlots.set(p.classId, new Set());

      const tSlots = teacherSlots.get(p.teacherProfileId)!;
      const cSlots = classSlots.get(p.classId)!;

      if (tSlots.has(key)) {
        conflicts.push(`Teacher conflict on ${p.day} Period ${p.periodNumber}`);
      }
      if (cSlots.has(key)) {
        conflicts.push(`Class conflict on ${p.day} Period ${p.periodNumber}`);
      }

      tSlots.add(key);
      cSlots.add(key);
    }

    return conflicts;
  },

  async createManual(
    schoolId: string,
    name: string,
    periods: PeriodInput[]
  ) {
    const conflicts = this.detectConflicts(periods);
    if (conflicts.length) throw new AppError(400, conflicts.join('; '));

    await prisma.schedule.updateMany({
      where: { schoolId },
      data: { isActive: false },
    });

    const schedule = await prisma.schedule.create({
      data: {
        name,
        schoolId,
        isActive: true,
        periods: { create: periods },
      },
      include: {
        periods: {
          include: {
            class: true,
            subject: true,
            teacherProfile: { include: { user: true } },
          },
        },
      },
    });

    const teacherEmails = new Set(
      schedule.periods.map((p) => p.teacherProfile.user.email)
    );
    for (const email of teacherEmails) {
      const teacher = schedule.periods.find((p) => p.teacherProfile.user.email === email);
      if (teacher) {
        await emailService.sendScheduleNotification(
          email,
          teacher.teacherProfile.user.name,
          `New schedule "${name}" has been published.`
        );
      }
    }

    return schedule;
  },

  parseUpload(buffer: Buffer, filename: string) {
    const ext = filename.split('.').pop()?.toLowerCase();
    let rows: Record<string, string>[] = [];

    if (ext === 'csv') {
      const content = buffer.toString('utf-8');
      rows = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(sheet) as Record<string, string>[];
    } else {
      throw new AppError(400, 'Unsupported file format. Use CSV or Excel.');
    }

    return rows.map((row) => ({
      day: String(row.day || row.Day || '').trim(),
      periodNumber: parseInt(String(row.periodNumber || row.Period || row.period || '0'), 10),
      startTime: String(row.startTime || row['Start Time'] || '').trim(),
      endTime: String(row.endTime || row['End Time'] || '').trim(),
      className: String(row.class || row.Class || '').trim(),
      section: String(row.section || row.Section || '').trim(),
      subject: String(row.subject || row.Subject || '').trim(),
      teacherEmail: String(row.teacherEmail || row.Teacher || row['Teacher Email'] || '').trim(),
    }));
  },

  async previewImport(schoolId: string, rows: ReturnType<typeof scheduleService.parseUpload>) {
    const preview = [];
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const dayKey = row.day.toLowerCase();
      const day = DAY_MAP[dayKey];
      if (!day) {
        errors.push(`Row ${i + 1}: Invalid day "${row.day}"`);
        continue;
      }

      const cls = await prisma.class.findFirst({
        where: { schoolId, name: row.className, section: row.section || '' },
      });
      const subject = await prisma.subject.findFirst({
        where: { schoolId, name: row.subject },
      });
      const teacher = await prisma.user.findFirst({
        where: { schoolId, email: row.teacherEmail, role: 'TEACHER' },
        include: { teacherProfile: true },
      });

      if (!cls) errors.push(`Row ${i + 1}: Class "${row.className}" not found`);
      if (!subject) errors.push(`Row ${i + 1}: Subject "${row.subject}" not found`);
      if (!teacher?.teacherProfile) errors.push(`Row ${i + 1}: Teacher "${row.teacherEmail}" not found`);

      preview.push({
        row: i + 1,
        day,
        periodNumber: row.periodNumber,
        startTime: row.startTime,
        endTime: row.endTime,
        classId: cls?.id,
        subjectId: subject?.id,
        teacherProfileId: teacher?.teacherProfile?.id,
        valid: !!(cls && subject && teacher?.teacherProfile),
      });
    }

    return { preview, errors };
  },

  async confirmImport(schoolId: string, name: string, periods: PeriodInput[]) {
    return this.createManual(schoolId, name, periods);
  },

  async generateWeekly(
    schoolId: string,
    name: string,
    config: {
      days: DayOfWeek[];
      periodsPerDay: number;
      startHour: number;
      periodDurationMinutes: number;
      assignments: Array<{
        day: DayOfWeek;
        periodNumber: number;
        classId: string;
        subjectId: string;
        teacherProfileId: string;
      }>;
    }
  ) {
    const periods: PeriodInput[] = config.assignments.map((a) => {
      const startMinutes = (config.startHour * 60) + (a.periodNumber - 1) * config.periodDurationMinutes;
      const endMinutes = startMinutes + config.periodDurationMinutes;
      const formatTime = (mins: number) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
      };
      return {
        day: a.day,
        periodNumber: a.periodNumber,
        startTime: formatTime(startMinutes),
        endTime: formatTime(endMinutes),
        classId: a.classId,
        subjectId: a.subjectId,
        teacherProfileId: a.teacherProfileId,
      };
    });

    return this.createManual(schoolId, name, periods);
  },
};
