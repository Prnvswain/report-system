'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, FileText } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';

interface TodayPeriod {
  reports?: Array<{ isCompleted?: boolean }>;
}

export default function TeacherDashboardPage() {
  const { data: periods } = useQuery({
    queryKey: ['today-schedule'],
    queryFn: () => apiClient.get<TodayPeriod[]>('/schedules/today'),
  });

  const completed = periods?.filter((p) => p.reports?.some((r) => r.isCompleted)).length || 0;
  const total = periods?.length || 0;

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="mb-8 bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold">Good morning! 👋</h2>
              <p className="mt-2 text-muted-foreground">
                You have {total} classes today. {completed} reports submitted.
              </p>
              <Link href="/teacher/reports" className="mt-4 inline-block">
                <Button className="gap-2">
                  Today&apos;s Report
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Today&apos;s Classes</CardTitle>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{completed} / {total}</p>
              <p className="text-sm text-muted-foreground">Completed classes / total classes</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Progress</CardTitle>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{total ? Math.round((completed / total) * 100) : 0}%</p>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${total ? Math.round((completed / total) * 100) : 0}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Reports completed today</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
