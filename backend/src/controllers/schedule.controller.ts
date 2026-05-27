import { Response } from 'express';
import multer from 'multer';
import { scheduleService } from '../services/schedule.service';
import { sendSuccess, sendError } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const scheduleController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schedules = await scheduleService.list(req.user!.schoolId!);
    sendSuccess(res, schedules);
  }),

  getActive: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schedule = await scheduleService.getActive(req.user!.schoolId!);
    sendSuccess(res, schedule);
  }),

  getToday: asyncHandler(async (req: AuthRequest, res: Response) => {
    const periods = await scheduleService.getTodayForTeacher(req.user!.id);
    sendSuccess(res, periods);
  }),

  createManual: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schedule = await scheduleService.createManual(
      req.user!.schoolId!,
      req.body.name,
      req.body.periods
    );
    sendSuccess(res, schedule, 'Schedule created', 201);
  }),

  uploadPreview: asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.file) return sendError(res, 'No file uploaded');
    const rows = scheduleService.parseUpload(req.file.buffer, req.file.originalname);
    const result = await scheduleService.previewImport(req.user!.schoolId!, rows);
    sendSuccess(res, result);
  }),

  confirmImport: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schedule = await scheduleService.confirmImport(
      req.user!.schoolId!,
      req.body.name,
      req.body.periods
    );
    sendSuccess(res, schedule, 'Schedule imported', 201);
  }),

  generate: asyncHandler(async (req: AuthRequest, res: Response) => {
    const schedule = await scheduleService.generateWeekly(
      req.user!.schoolId!,
      req.body.name,
      req.body.config
    );
    sendSuccess(res, schedule, 'Schedule generated', 201);
  }),

  detectConflicts: asyncHandler(async (req: AuthRequest, res: Response) => {
    const conflicts = scheduleService.detectConflicts(req.body.periods);
    sendSuccess(res, { conflicts, hasConflicts: conflicts.length > 0 });
  }),
};
