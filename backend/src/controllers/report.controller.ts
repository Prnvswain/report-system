import { Response } from 'express';
import { reportService } from '../services/report.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const reportController = {
  submit: asyncHandler(async (req: AuthRequest, res: Response) => {
    const report = await reportService.submit(req.user!.id, req.body);
    sendSuccess(res, report, 'Report submitted', 201);
  }),

  getMyReports: asyncHandler(async (req: AuthRequest, res: Response) => {
    const reports = await reportService.getMyReports(req.user!.id, {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    });
    sendSuccess(res, reports);
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const reports = await reportService.listForSchool(req.user!.schoolId!, {
      teacherId: req.query.teacherId as string,
      classId: req.query.classId as string,
      subjectId: req.query.subjectId as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      search: req.query.search as string,
    });
    sendSuccess(res, reports);
  }),

  exportCsv: asyncHandler(async (req: AuthRequest, res: Response) => {
    const csv = await reportService.exportCsv(req.user!.schoolId!, {
      teacherId: req.query.teacherId as string,
      classId: req.query.classId as string,
      subjectId: req.query.subjectId as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.csv');
    res.send(csv);
  }),

  exportPdf: asyncHandler(async (req: AuthRequest, res: Response) => {
    const pdf = await reportService.exportPdf(req.user!.schoolId!, {
      teacherId: req.query.teacherId as string,
      classId: req.query.classId as string,
      subjectId: req.query.subjectId as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.pdf');
    res.send(pdf);
  }),
};
