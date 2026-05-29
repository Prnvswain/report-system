import { Response } from 'express';
import { subjectService } from '../services/subject.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const subjectController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const subjects = await subjectService.list(req.user!.schoolId!, req.query.search as string);
    sendSuccess(res, subjects);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const subject = await subjectService.create(req.user!.schoolId!, req.body);
    sendSuccess(res, subject, 'Subject created', 201);
  }),

  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await subjectService.remove(req.params.id, req.user!.schoolId!);
    sendSuccess(res, null, 'Subject deleted');
  }),
};