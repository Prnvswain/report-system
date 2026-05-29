export const baseTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f5; margin: 0; padding: 40px 20px; }
    .container { max-width: 560px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .logo { font-size: 20px; font-weight: 700; color: #18181b; margin-bottom: 24px; }
    h1 { font-size: 24px; color: #18181b; margin: 0 0 16px; }
    p { color: #52525b; line-height: 1.6; margin: 0 0 16px; }
    .btn { display: inline-block; background: #18181b; color: #fff !important; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0; }
    .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e4e4e7; font-size: 12px; color: #a1a1aa; }
    .code { font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #18181b; background: #f4f4f5; padding: 16px 24px; border-radius: 8px; text-align: center; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">Teacher Report System</div>
    ${content}
    <div class="footer">© ${new Date().getFullYear()} Teacher Report System. All rights reserved.</div>
  </div>
</body>
</html>
`;

export const welcomeEmail = (name: string) =>
  baseTemplate(`
    <h1>Welcome, ${name}!</h1>
    <p>Your account has been created successfully. You can now access the Teacher Daily Report & Schedule Management System.</p>
    <p>Log in to get started with managing schedules and submitting daily reports.</p>
  `);

export const teacherCredentialsEmail = (name: string, email: string, password: string) =>
  baseTemplate(`
    <h1>Welcome, ${name}!</h1>
    <p>Your teacher account is ready. Use the credentials below to log in:</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Password:</strong> ${password}</p>
    <p>For security, please change your password after first login.</p>
  `);

export const verificationEmail = (name: string, otp: string) =>
  baseTemplate(`
    <h1>Verify your email</h1>
    <p>Hi ${name}, use the verification code below to verify your email address:</p>
    <div class="code">${otp}</div>
    <p>This code expires in 15 minutes.</p>
  `);

export const passwordResetEmail = (name: string, resetUrl: string) =>
  baseTemplate(`
    <h1>Reset your password</h1>
    <p>Hi ${name}, we received a request to reset your password.</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `);

export const teacherApprovalEmail = (name: string) =>
  baseTemplate(`
    <h1>Account Approved!</h1>
    <p>Hi ${name}, great news! Your teacher account has been approved by your school administrator.</p>
    <p>You can now log in and access your schedule and submit daily reports.</p>
  `);

export const scheduleNotificationEmail = (name: string, scheduleDetails: string) =>
  baseTemplate(`
    <h1>Schedule Update</h1>
    <p>Hi ${name}, your schedule has been updated:</p>
    <p>${scheduleDetails}</p>
    <p>Log in to view your complete timetable.</p>
  `);
