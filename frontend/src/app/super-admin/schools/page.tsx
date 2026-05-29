'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

interface School {
  id: string;
  name: string;
  email?: string;
  _count: { users: number; classes: number; adminProfiles: number };
  subscriptions: Array<{ plan: string; status: string }>;
}

interface SchoolDetails {
  id: string;
  name: string;
  _count: { users: number; classes: number; adminProfiles: number };
  users: Array<{ id: string; name: string; email: string; status: string; _count: { reports: number } }>;
  adminProfiles: Array<{ user: { id: string; name: string; email: string; status: string } }>;
}

export default function SuperAdminSchoolsPage() {
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);

  const { data: schools } = useQuery({
    queryKey: ['all-schools'],
    queryFn: () => apiClient.get<School[]>('/super-admin/schools'),
  });

  const { data: schoolDetails } = useQuery({
    queryKey: ['school-details', selectedSchoolId],
    queryFn: () => apiClient.get<SchoolDetails>(`/super-admin/schools/${selectedSchoolId}`),
    enabled: Boolean(selectedSchoolId),
  });

  return (
    <>
      <DashboardHeader title="All Schools" />
      <div className="p-8 space-y-4">
        {schools?.map((school) => (
          <Card
            key={school.id}
            className="cursor-pointer transition-colors hover:border-primary/40"
            onClick={() => setSelectedSchoolId(school.id)}
          >
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{school.name}</p>
                <p className="text-sm text-muted-foreground">
                  Teachers: {school._count.users - school._count.adminProfiles} · Admins: {school._count.adminProfiles} · Classes: {school._count.classes}
                </p>
              </div>
              {school.subscriptions[0] && (
                <Badge>{school.subscriptions[0].plan} - {school.subscriptions[0].status}</Badge>
              )}
            </CardContent>
          </Card>
        ))}

        {schoolDetails && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="space-y-3 p-4">
              <p className="font-semibold">{schoolDetails.name} Dashboard</p>
              <p className="text-sm text-muted-foreground">
                Teachers: {schoolDetails.users.length} · Admins: {schoolDetails.adminProfiles.length}
              </p>
              <div>
                <p className="mb-2 text-sm font-medium">Teachers</p>
                <div className="space-y-2">
                  {schoolDetails.users.map((teacher) => (
                    <div key={teacher.id} className="rounded-md border border-border p-2 text-sm">
                      {teacher.name} · {teacher.email} · Reports: {teacher._count.reports}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Admins under school</p>
                <div className="space-y-2">
                  {schoolDetails.adminProfiles.map((admin) => (
                    <div key={admin.user.id} className="rounded-md border border-border p-2 text-sm">
                      {admin.user.name} · {admin.user.email}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        )}
      </div>
    </>
  );
}
