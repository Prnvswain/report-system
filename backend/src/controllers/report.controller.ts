import { Response } from 'express';
import { reportService } from '../services/report.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

function parsePagination(query: Record<string, unknown>) {
  return {
    page: query.page ? parseInt(String(query.page), 10) : undefined,
    limit: query.limit ? parseInt(String(query.limit), 10) : undefined,
  };
}

export const reportController = {
  getClasses: asyncHandler(async (req: AuthRequest, res: Response) => {
    const classes = await reportService.getTeacherClasses(
      req.user!.id,
      req.user!.schoolId!
    );
    sendSuccess(res, classes);
  }),

  getSubjects: asyncHandler(async (req: AuthRequest, res: Response) => {
    const subjects = await reportService.getTeacherSubjects(
      req.user!.id,
      req.user!.schoolId!
    );
    sendSuccess(res, subjects);
  }),

  getTodayDraft: asyncHandler(async (req: AuthRequest, res: Response) => {
    const draft = await reportService.getTodayDraft(req.user!.id);
    sendSuccess(res, draft);
  }),

  saveDraft: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { entries, reportDate } = req.body;
    const report = await reportService.saveDraft(
      req.user!.id,
      req.user!.schoolId!,
      entries ?? [],
      reportDate
    );
    sendSuccess(res, report, 'Draft saved');
  }),

  submit: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { entries, reportDate } = req.body;
    const report = await reportService.submit(
      req.user!.id,
      req.user!.schoolId!,
      entries ?? [],
      reportDate
    );
    sendSuccess(res, report, 'Report submitted', 201);
  }),

  getMyReports: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await reportService.getMyReports(req.user!.id, {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      ...parsePagination(req.query),
    });
    sendSuccess(res, result);
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await reportService.listForSchool(req.user!.schoolId!, {
      teacherName: (req.query.teacher_name || req.query.teacherName) as string,
      date: req.query.date as string,
      classId: (req.query.class_id || req.query.classId) as string,
      subjectId: (req.query.subject_id || req.query.subjectId) as string,
      ...parsePagination(req.query),
    });
    sendSuccess(res, result);
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = String(req.params.id);
    const report = await reportService.getById(id, req.user!.schoolId!);
    sendSuccess(res, report);
  }),

  downloadCsv: asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = String(req.params.id);
    const { buffer, mimeType, filename } = await reportService.downloadFile(
      id,
      req.user!.schoolId!,
      'csv'
    );
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.send(buffer);
  }),

  downloadPdf: asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = String(req.params.id);
    const { buffer, mimeType, filename } = await reportService.downloadFile(
      id,
      req.user!.schoolId!,
      'pdf'
    );
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.send(buffer);
  }),

  exportCsv: asyncHandler(async (req: AuthRequest, res: Response) => {
    const csv = await reportService.exportCsv(req.user!.schoolId!, {
      teacherName: (req.query.teacher_name || req.query.teacherName) as string,
      date: req.query.date as string,
      classId: (req.query.class_id || req.query.classId) as string,
      subjectId: (req.query.subject_id || req.query.subjectId) as string,
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.csv');
    res.send(csv);
  }),

  exportPdf: asyncHandler(async (req: AuthRequest, res: Response) => {
    const pdf = await reportService.exportPdf(req.user!.schoolId!, {
      teacherName: (req.query.teacher_name || req.query.teacherName) as string,
      date: req.query.date as string,
      classId: (req.query.class_id || req.query.classId) as string,
      subjectId: (req.query.subject_id || req.query.subjectId) as string,
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.pdf');
    res.send(pdf);
  }),
};
