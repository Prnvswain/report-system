'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Search, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
interface DailyReportListItem {
  id: string;
  teacherName: string;
  reportDate: string;
  submittedAt: string | null;
  totalEntries: number;
  status: string;
}

interface PaginatedDailyReports {
  items: DailyReportListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface DailyReportDetail {
  id: string;
  reportDate: string;
  submittedAt: string | null;
  status: string;
  teacher: { name: string };
  school: { name: string };
  entries: Array<{
    id: string;
    description: string;
    isCompleted: boolean;
    class: { name: string; section: string };
    subject: { name: string };
  }>;
}
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { apiClient, getExportUrl } from '@/lib/api';

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface SubjectOption {
  id: string;
  name: string;
}

export default function AdminReportsPage() {
  const [teacherName, setTeacherName] = useState('');
  const [date, setDate] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const limit = 10;

  const queryParams = new URLSearchParams();
  if (teacherName) queryParams.set('teacher_name', teacherName);
  if (date) queryParams.set('date', date);
  if (classId) queryParams.set('class_id', classId);
  if (subjectId) queryParams.set('subject_id', subjectId);
  queryParams.set('page', String(page));
  queryParams.set('limit', String(limit));

  const filterParams: Record<string, string> = {};
  if (teacherName) filterParams.teacher_name = teacherName;
  if (date) filterParams.date = date;
  if (classId) filterParams.class_id = classId;
  if (subjectId) filterParams.subject_id = subjectId;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', teacherName, date, classId, subjectId, page],
    queryFn: () =>
      apiClient.get<PaginatedDailyReports>(`/reports?${queryParams.toString()}`),
  });

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ['report-detail', selectedId],
    queryFn: () => apiClient.get<DailyReportDetail>(`/reports/${selectedId}`),
    enabled: !!selectedId,
  });

  const { data: classes } = useQuery({
    queryKey: ['classes-list'],
    queryFn: () => apiClient.get<ClassOption[]>('/classes'),
  });

  const { data: subjects } = useQuery({
    queryKey: ['subjects-list'],
    queryFn: () => apiClient.get<SubjectOption[]>('/classes/subjects/list'),
  });

  return (
    <>
      <DashboardHeader title="Reports" />
      <div className="p-8">
        <div className="mb-6 flex flex-wrap items-end gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search teacher name..."
              value={teacherName}
              onChange={(e) => {
                setTeacherName(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Input
            type="date"
            className="w-40"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
          />
          <Select
            value={classId || 'all'}
            onValueChange={(v) => {
              setClassId(v === 'all' ? '' : v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {classes?.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} {c.section}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={subjectId || 'all'}
            onValueChange={(v) => {
              setSubjectId(v === 'all' ? '' : v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All subjects</SelectItem>
              {subjects?.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <a href={getExportUrl('/reports/export/csv', filterParams)} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" /> CSV
            </Button>
          </a>
          <a href={getExportUrl('/reports/export/pdf', filterParams)} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" /> PDF
            </Button>
          </a>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium">Teacher</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Entries</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    <td colSpan={6} className="px-4 py-4">
                      <Skeleton className="h-6 w-full" />
                    </td>
                  </tr>
                ))
              ) : data?.items?.length ? (
                data.items.map((report) => (
                  <tr
                    key={report.id}
                    className="cursor-pointer border-b transition-colors hover:bg-muted/30"
                    onClick={() => setSelectedId(report.id)}
                  >
                    <td className="px-4 py-3 font-medium">{report.teacherName}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(report.reportDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {report.submittedAt
                        ? new Date(report.submittedAt).toLocaleTimeString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3">{report.totalEntries}</td>
                    <td className="px-4 py-3">
                      <Badge variant={report.status === 'SUBMITTED' ? 'default' : 'outline'}>
                        {report.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        <a
                          href={getExportUrl(`/reports/download/csv/${report.id}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="sm">CSV</Button>
                        </a>
                        <a
                          href={getExportUrl(`/reports/download/pdf/${report.id}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="sm">PDF</Button>
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    <FileText className="mx-auto mb-2 h-8 w-8 opacity-40" />
                    No reports found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {data.page} of {data.totalPages} ({data.total} reports)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : detail ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Teacher:</span>{' '}
                  {detail.teacher.name}
                </div>
                <div>
                  <span className="text-muted-foreground">Date:</span>{' '}
                  {new Date(detail.reportDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">School:</span> {detail.school.name}
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>{' '}
                  <Badge>{detail.status}</Badge>
                </div>
              </div>
              <div className="space-y-3">
                {detail.entries.map((entry, i) => (
                  <div key={entry.id} className="rounded-lg border p-4">
                    <p className="text-xs font-medium text-muted-foreground">Entry {i + 1}</p>
                    <p className="mt-1 font-medium">
                      {entry.class.name} {entry.class.section} · {entry.subject.name}
                    </p>
                    <p className="mt-2 text-sm">{entry.description}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {entry.isCompleted ? 'Completed' : 'In progress'}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <a href={getExportUrl(`/reports/download/pdf/${detail.id}`)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" /> Download PDF
                  </Button>
                </a>
                <a href={getExportUrl(`/reports/download/csv/${detail.id}`)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" /> Download CSV
                  </Button>
                </a>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
