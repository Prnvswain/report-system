'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function SuperAdminAdminsPage() {
  const { data: admins } = useQuery({
    queryKey: ['all-admins'],
    queryFn: () => apiClient.get<Array<{ id: string; name: string; email: string; school?: { name: string } }>>('/super-admin/admins'),
  });

  return (
    <>
      <DashboardHeader title="All Admins" />
      <div className="p-8 space-y-3">
        {admins?.map((admin) => (
          <Card key={admin.id}>
            <CardContent className="p-4">
              <p className="font-medium">{admin.name}</p>
              <p className="text-sm text-muted-foreground">{admin.email} · {admin.school?.name || 'No school'}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
