import { Response } from 'express';
import { superAdminService } from '../services/superadmin.service';
import { sendSuccess } from '../utils/response';
import { asyncHandler } from '../utils/errors';

export const superAdminController = {
  getStats: asyncHandler(async (_req, res: Response) => {
    const stats = await superAdminService.getPlatformStats();
    sendSuccess(res, stats);
  }),

  getSchools: asyncHandler(async (_req, res: Response) => {
    const schools = await superAdminService.getAllSchools();
    sendSuccess(res, schools);
  }),

  getAdmins: asyncHandler(async (_req, res: Response) => {
    const admins = await superAdminService.getAllAdmins();
    sendSuccess(res, admins);
  }),

  getTeachers: asyncHandler(async (_req, res: Response) => {
    const teachers = await superAdminService.getAllTeachers();
    sendSuccess(res, teachers);
  }),

  getSchoolById: asyncHandler(async (req, res: Response) => {
    const school = await superAdminService.getSchoolById(req.params.id as string);
    sendSuccess(res, school);
  }),

  getAdminById: asyncHandler(async (req, res: Response) => {
    const admin = await superAdminService.getAdminById(req.params.id as string);
    sendSuccess(res, admin);
  }),
};
