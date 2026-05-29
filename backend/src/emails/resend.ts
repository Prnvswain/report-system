import nodemailer from 'nodemailer';
import { env } from '../config/env';
import {
  welcomeEmail,
  teacherCredentialsEmail,
  verificationEmail,
  passwordResetEmail,
  teacherApprovalEmail,
  scheduleNotificationEmail,
} from './templates';

const hasSmtpConfig = Boolean(
  env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS && env.SMTP_FROM
);

const transporter = hasSmtpConfig
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })
  : null;

const send = async (to: string, subject: string, html: string) => {
  if (!transporter) {
    console.warn(`[Email Skipped] SMTP not configured. To: ${to} | Subject: ${subject}`);
    return { id: 'mock' };
  }

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      html,
    });
    return { id: info.messageId };
  } catch (error) {
    console.error('SMTP email sending failed:', error);
    throw new Error('Failed to send email via SMTP');
  }
};

export const emailService = {
  sendWelcome: (to: string, name: string) =>
    send(to, 'Welcome to Teacher Report System', welcomeEmail(name)),

  sendTeacherCredentials: (to: string, name: string, password: string) =>
    send(to, 'Your Teacher Login Credentials', teacherCredentialsEmail(name, to, password)),

  sendVerification: (to: string, name: string, otp: string) =>
    send(to, 'Verify your email', verificationEmail(name, otp)),

  sendPasswordReset: (to: string, name: string, resetUrl: string) =>
    send(to, 'Reset your password', passwordResetEmail(name, resetUrl)),

  sendTeacherApproval: (to: string, name: string) =>
    send(to, 'Your account has been approved', teacherApprovalEmail(name)),

  sendScheduleNotification: (to: string, name: string, details: string) =>
    send(to, 'Schedule Update', scheduleNotificationEmail(name, details)),
};
