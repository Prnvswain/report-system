import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { AuthUser } from '@trs/shared';

export const signToken = (payload: AuthUser): string => {
  return jwt.sign(
  payload,
  env.JWT_SECRET as string,
  { expiresIn: env.JWT_EXPIRES_IN as any }
);
};

export const verifyToken = (token: string): AuthUser => {
  return jwt.verify(token, env.JWT_SECRET as string) as AuthUser;
};
