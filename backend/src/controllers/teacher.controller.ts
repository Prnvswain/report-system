import { Response } from 'express';
import { teacherService } from '../services/teacher.service';
import { sendSuccess, sendError } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const teacherController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teachers = await teacherService.list(req.user!.schoolId!, req.query.search as string);
    sendSuccess(res, teachers);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.create(req.user!.schoolId!, req.body);
    sendSuccess(res, teacher, 'Teacher created', 201);
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.getById(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, teacher);
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.update(req.params.id as string, req.user!.schoolId!, req.body);
    sendSuccess(res, teacher);
  }),

  approve: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.approve(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, teacher, 'Teacher approved');
  }),

  disable: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.disable(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, teacher, 'Teacher disabled');
  }),

  enable: asyncHandler(async (req: AuthRequest, res: Response) => {
    const teacher = await teacherService.enable(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, teacher, 'Teacher enabled');
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await teacherService.remove(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, null, 'Teacher removed');
  }),
};
