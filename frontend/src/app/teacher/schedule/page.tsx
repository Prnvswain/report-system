'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Skeleton } from '@/components/ui/skeleton';
import { SchedulePeriodCard } from '@/components/teacher/schedule-period-card';
import { apiClient } from '@/lib/api';

export default function TeacherSchedulePage() {
  const { data: periods, isLoading } = useQuery({
    queryKey: ['today-schedule'],
    queryFn: () => apiClient.get<Array<Parameters<typeof SchedulePeriodCard>[0]['period']>>('/schedules/today'),
  });

  const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <>
      <DashboardHeader title="Today's Schedule" />
      <div className="p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8 flex items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{dayName}</h2>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </motion.div>

        <div className="space-y-4">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)
          ) : periods?.length ? (
            periods.map((period) => (
              <SchedulePeriodCard key={period.id} period={period} />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg font-medium">No classes scheduled for today</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Your administrator will assign your timetable.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
