import { Response } from 'express';
import { notificationService } from '../services/notification.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

export const notificationController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const notifications = await notificationService.list(req.user!.id);
    sendSuccess(res, notifications);
  }),

  markRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    await notificationService.markRead(req.params.id as string, req.user!.id);
    sendSuccess(res, null, 'Marked as read');
  }),
};
