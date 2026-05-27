import { Response } from 'express';
import { classService } from '../services/class.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const classController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const classes = await classService.list(req.user!.schoolId!, req.query.search as string);
    sendSuccess(res, classes);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const cls = await classService.create(req.user!.schoolId!, req.body);
    sendSuccess(res, cls, 'Class created', 201);
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const cls = await classService.getById(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, cls);
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const cls = await classService.update(req.params.id as string, req.user!.schoolId!, req.body);
    sendSuccess(res, cls);
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await classService.remove(req.params.id as string, req.user!.schoolId!);
    sendSuccess(res, null, 'Class removed');
  }),

  listSubjects: asyncHandler(async (req: AuthRequest, res: Response) => {
    const subjects = await classService.listSubjects(req.user!.schoolId!);
    sendSuccess(res, subjects);
  }),

  createSubject: asyncHandler(async (req: AuthRequest, res: Response) => {
    const subject = await classService.createSubject(
      req.user!.schoolId!,
      req.body.name,
      req.body.code
    );
    sendSuccess(res, subject, 'Subject created', 201);
  }),
};
