export const DAYS_OF_WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const;

export const SUBSCRIPTION_PLANS = ['BASIC', 'PRO', 'ENTERPRISE'] as const;

export const ROLE_ROUTES: Record<string, string> = {
  SUPER_ADMIN: '/super-admin/dashboard',
  ADMIN: '/admin/dashboard',
  TEACHER: '/teacher/dashboard',
};

export const COOKIE_NAME = 'trs_token';
