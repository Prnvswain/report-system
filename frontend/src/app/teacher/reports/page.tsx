'use client';

import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';

interface DailyReportHistory {
  id: string;
  reportDate: string;
  submittedAt: string | null;
  status: string;
  entries: Array<{
    id: string;
    description: string;
    isCompleted: boolean;
    class: { name: string; section: string };
    subject: { name: string };
  }>;
}

interface PaginatedResult {
  items: DailyReportHistory[];
  total: number;
}

export default function TeacherReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-reports'],
    queryFn: () => apiClient.get<PaginatedResult>('/reports/my?limit=50'),
  });

  const reports = data?.items ?? [];

  return (
    <>
      <DashboardHeader title="My Reports" />
      <div className="p-8">
        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)
          ) : reports.length ? (
            reports.map((report) => (
              <Card key={report.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {new Date(report.reportDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                        <Badge variant="outline">{report.status}</Badge>
                      </div>
                      {report.entries.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-lg border border-border/60 bg-muted/20 p-3"
                        >
                          <p className="text-sm font-medium">
                            {entry.class.name} {entry.class.section} · {entry.subject.name}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground line-clamp-3">
                            {entry.description}
                          </p>
                          {entry.isCompleted && (
                            <Badge className="mt-2" variant="secondary">
                              Completed
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                    {report.submittedAt && (
                      <p className="text-sm text-muted-foreground">
                        {new Date(report.submittedAt).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg font-medium">No reports yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Submit your first daily report from Today&apos;s Report.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
