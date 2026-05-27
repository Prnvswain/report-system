'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function AdminAnalyticsPage() {
  const { data } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiClient.get<Record<string, number>>('/analytics/dashboard'),
  });

  return (
    <>
      <DashboardHeader title="Analytics" />
      <div className="p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Report Activity</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{data?.todayReports ?? 0}</p>
              <p className="text-sm text-muted-foreground">Reports submitted today</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Total Reports</CardTitle></CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{data?.reports ?? 0}</p>
              <p className="text-sm text-muted-foreground">All time reports</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
