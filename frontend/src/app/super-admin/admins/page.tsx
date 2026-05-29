'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

interface AdminItem {
  id: string;
  name: string;
  email: string;
  school?: { name: string };
}

interface AdminDetails {
  id: string;
  name: string;
  email: string;
  school: { id: string; name: string } | null;
  teachers: Array<{
    id: string;
    name: string;
    email: string;
    status: string;
    reportCount: number;
    recentReports: Array<{ id: string; topicCovered: string; reportDate: string }>;
  }>;
}

export default function SuperAdminAdminsPage() {
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);

  const { data: admins } = useQuery({
    queryKey: ['all-admins'],
    queryFn: () => apiClient.get<AdminItem[]>('/super-admin/admins'),
  });

  const { data: adminDetails } = useQuery({
    queryKey: ['admin-details', selectedAdminId],
    queryFn: () => apiClient.get<AdminDetails>(`/super-admin/admins/${selectedAdminId}`),
    enabled: Boolean(selectedAdminId),
  });

  return (
    <>
      <DashboardHeader title="All Admins" />
      <div className="p-8 space-y-3">
        {admins?.map((admin) => (
          <Card
            key={admin.id}
            className="cursor-pointer transition-colors hover:border-primary/40"
            onClick={() => setSelectedAdminId(admin.id)}
          >
            <CardContent className="p-4">
              <p className="font-medium">{admin.name}</p>
              <p className="text-sm text-muted-foreground">{admin.email} · {admin.school?.name || 'No school'}</p>
            </CardContent>
          </Card>
        ))}

        {adminDetails && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="space-y-3 p-4">
              <p className="font-semibold">
                {adminDetails.name} · {adminDetails.school?.name || 'No school assigned'}
              </p>
              <p className="text-sm text-muted-foreground">Teachers under this admin</p>
              <div className="space-y-2">
                {adminDetails.teachers.map((teacher) => (
                  <div key={teacher.id} className="rounded-md border border-border p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{teacher.name}</p>
                      <Badge variant={teacher.status === 'ACTIVE' ? 'success' : teacher.status === 'PENDING' ? 'warning' : 'secondary'}>
                        {teacher.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{teacher.email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Submitted reports: {teacher.reportCount}</p>
                    {teacher.recentReports.length > 0 && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Latest: {teacher.recentReports[0].topicCovered}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </motion.div>
        )}
      </div>
    </>
  );
}
