'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

interface School {
  id: string;
  name: string;
  email?: string;
  _count: { users: number; classes: number };
  subscriptions: Array<{ plan: string; status: string }>;
}

export default function SuperAdminSchoolsPage() {
  const { data: schools } = useQuery({
    queryKey: ['all-schools'],
    queryFn: () => apiClient.get<School[]>('/super-admin/schools'),
  });

  return (
    <>
      <DashboardHeader title="All Schools" />
      <div className="p-8 space-y-3">
        {schools?.map((school) => (
          <Card key={school.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{school.name}</p>
                <p className="text-sm text-muted-foreground">
                  {school._count.users} users · {school._count.classes} classes
                </p>
              </div>
              {school.subscriptions[0] && (
                <Badge>{school.subscriptions[0].plan} - {school.subscriptions[0].status}</Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
