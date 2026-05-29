'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, FileText, ArrowRight } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';

export default function TeacherDashboardPage() {
  const { data: todayDraft } = useQuery({
    queryKey: ['today-draft'],
    queryFn: () =>
      apiClient.get<{ status: string; entries?: unknown[] } | null>('/reports/draft/today'),
  });

  const submitted = todayDraft?.status === 'SUBMITTED';
  const entryCount = todayDraft?.entries?.length ?? 0;

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="mb-8 bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold">Good morning! 👋</h2>
              <p className="mt-2 text-muted-foreground">
                {submitted
                  ? "Today's daily report is submitted."
                  : `Build today's report${entryCount ? ` (${entryCount} draft ${entryCount === 1 ? 'entry' : 'entries'})` : ''}.`}
              </p>
              <Link href="/teacher/schedule" className="mt-4 inline-block">
                <Button className="gap-2">
                  {submitted ? 'View Report' : "Open Today's Report"} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Today&apos;s Report</CardTitle>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{entryCount}</p>
              <p className="text-sm text-muted-foreground">
                {submitted ? 'Submitted' : 'Draft entries'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Status</CardTitle>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{submitted ? 'Done' : 'Pending'}</p>
              <p className="text-sm text-muted-foreground">Daily report for today</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
