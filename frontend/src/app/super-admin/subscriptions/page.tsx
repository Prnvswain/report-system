'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

export default function SuperAdminSubscriptionsPage() {
  const { data } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: () => apiClient.get<{ subscriptions: Array<{ id: string; plan: string; status: string; amount: number; billingCycle: string; school: { name: string } }> }>('/super-admin/stats'),
  });

  return (
    <>
      <DashboardHeader title="Subscriptions" />
      <div className="p-8 space-y-3">
        {data?.subscriptions?.map((sub) => (
          <Card key={sub.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{sub.school.name}</p>
                <p className="text-sm text-muted-foreground">{sub.billingCycle} billing</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge>{sub.plan}</Badge>
                <Badge variant="outline">{sub.status}</Badge>
                <span className="font-semibold">${sub.amount}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
