import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { verifyToken } from '../utils/jwt';
import { sendError } from '../utils/response';
import { COOKIE_NAME } from '@trs/shared';
import type { AuthUser } from '@trs/shared';

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.[COOKIE_NAME] || req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return sendError(res, 'Authentication required', 401);
    }
    req.user = verifyToken(token);
    next();
  } catch {
    return sendError(res, 'Invalid or expired token', 401);
  }
};

export const authorize = (...roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }
    if (!roles.includes(req.user.role as unknown as Role)) {
      return sendError(res, 'Insufficient permissions', 403);
    }
    next();
  };
};
