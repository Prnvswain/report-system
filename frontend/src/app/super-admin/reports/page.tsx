'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function SuperAdminReportsPage() {
  const { data } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: () => apiClient.get<{ reports: number }>('/super-admin/stats'),
  });

  return (
    <>
      <DashboardHeader title="Platform Reports" />
      <div className="p-8">
        <Card>
          <CardHeader><CardTitle>Total Reports Across Platform</CardTitle></CardHeader>
          <CardContent>
            <p className="text-5xl font-bold">{data?.reports ?? 0}</p>
            <p className="mt-2 text-muted-foreground">Reports submitted by all teachers</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
