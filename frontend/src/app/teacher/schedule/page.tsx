'use client';

import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { DailyReportForm } from '@/components/teacher/daily-report-form';

export default function TeacherTodayReportPage() {
  const today = new Date();

  return (
    <>
      <DashboardHeader title="Today's Report" />
      <div className="p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8 flex items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">
              {today.toLocaleDateString('en-US', { weekday: 'long' })}
            </h2>
            <p className="text-sm text-muted-foreground">
              {today.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        </motion.div>

        <DailyReportForm />
      </div>
    </>
  );
}
