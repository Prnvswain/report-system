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
  teacherName?: string;
  teacherId?: string;
  classId?: string;
  subjectId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface ReportEntryInput {
  classId: string;
  subjectId: string;
  description: string;
  isCompleted?: boolean;
}

export interface DailyReportListItem {
  id: string;
  teacherName: string;
  reportDate: string;
  submittedAt: string | null;
  totalEntries: number;
  status: string;
  csvFileUrl?: string | null;
  pdfFileUrl?: string | null;
}

export interface PaginatedDailyReports {
  items: DailyReportListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DailyReportDetail {
  id: string;
  reportDate: string;
  submittedAt: string | null;
  status: string;
  csvFileUrl?: string | null;
  pdfFileUrl?: string | null;
  teacher: { id: string; name: string; email: string };
  school: { id: string; name: string };
  entries: Array<{
    id: string;
    description: string;
    isCompleted: boolean;
    class: { id: string; name: string; section: string };
    subject: { id: string; name: string };
  }>;
}
