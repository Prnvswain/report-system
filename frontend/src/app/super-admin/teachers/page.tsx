'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

export default function SuperAdminTeachersPage() {
  const { data: teachers } = useQuery({
    queryKey: ['all-teachers'],
    queryFn: () => apiClient.get<Array<{ id: string; name: string; email: string; status: string; school?: { name: string } }>>('/super-admin/teachers'),
  });

  return (
    <>
      <DashboardHeader title="All Teachers" />
      <div className="p-8 space-y-3">
        {teachers?.map((teacher) => (
          <Card key={teacher.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{teacher.name}</p>
                <p className="text-sm text-muted-foreground">{teacher.email} · {teacher.school?.name}</p>
              </div>
              <Badge variant="outline">{teacher.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
