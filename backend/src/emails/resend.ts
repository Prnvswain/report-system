import { Resend } from 'resend';
import { env } from '../config/env';
import {
  welcomeEmail,
  verificationEmail,
  passwordResetEmail,
  teacherApprovalEmail,
  scheduleNotificationEmail,
} from './templates';

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

const send = async (to: string, subject: string, html: string) => {
  if (!resend) {
    console.log(`[Email Mock] To: ${to} | Subject: ${subject}`);
    return { id: 'mock' };
  }
  return resend.emails.send({ from: env.EMAIL_FROM, to, subject, html });
};

export const emailService = {
  sendWelcome: (to: string, name: string) =>
    send(to, 'Welcome to Teacher Report System', welcomeEmail(name)),

  sendVerification: (to: string, name: string, otp: string) =>
    send(to, 'Verify your email', verificationEmail(name, otp)),

  sendPasswordReset: (to: string, name: string, resetUrl: string) =>
    send(to, 'Reset your password', passwordResetEmail(name, resetUrl)),

  sendTeacherApproval: (to: string, name: string) =>
    send(to, 'Your account has been approved', teacherApprovalEmail(name)),

  sendScheduleNotification: (to: string, name: string, details: string) =>
    send(to, 'Schedule Update', scheduleNotificationEmail(name, details)),
};
