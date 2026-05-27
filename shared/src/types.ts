export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  schoolId?: string | null;
  status: string;
  profilePhoto?: string | null;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface ReportFilters {
  teacherId?: string;
  classId?: string;
  subjectId?: string;
  startDate?: string;
  endDate?: string;
}
