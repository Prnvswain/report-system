'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, BookOpen, FileText, Calendar } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';

interface DashboardStats {
  teachers: number;
  classes: number;
  reports: number;
  schedules: number;
  todayReports: number;
  recentReports: Array<{
    id: string;
    reportDate: string;
    submittedAt: string | null;
    teacher: { name: string };
    entries: Array<{
      class: { name: string; section: string };
      subject: { name: string };
    }>;
  }>;
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiClient.get<DashboardStats>('/analytics/dashboard'),
  });

  const stats = [
    { label: 'Active Teachers', value: data?.teachers, icon: Users },
    { label: 'Classes', value: data?.classes, icon: BookOpen },
    { label: 'Total Reports', value: data?.reports, icon: FileText },
    { label: 'Active Schedules', value: data?.schedules, icon: Calendar },
  ];

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-3xl font-bold">{stat.value ?? 0}</p>}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : data?.recentReports?.length ? (
              <div className="space-y-4">
                {data.recentReports.map((report) => {
                  const first = report.entries[0];
                  return (
                  <div key={report.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div>
                      <p className="font-medium">{report.teacher.name}&apos;s Daily Report</p>
                      <p className="text-sm text-muted-foreground">
                        {report.entries.length} {report.entries.length === 1 ? 'entry' : 'entries'}
                        {first ? ` · ${first.class.name} ${first.class.section} · ${first.subject.name}` : ''}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(report.reportDate).toLocaleDateString()}
                    </span>
                  </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No reports yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
