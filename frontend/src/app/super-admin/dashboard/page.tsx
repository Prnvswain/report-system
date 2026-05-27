'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Building2, Users, FileText, DollarSign } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

interface PlatformStats {
  schools: number;
  admins: number;
  teachers: number;
  reports: number;
  revenue: number;
  planBreakdown: Record<string, number>;
}

export default function SuperAdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: () => apiClient.get<PlatformStats>('/super-admin/stats'),
  });

  const stats = [
    { label: 'Schools', value: data?.schools, icon: Building2 },
    { label: 'Admins', value: data?.admins, icon: Users },
    { label: 'Teachers', value: data?.teachers, icon: Users },
    { label: 'Reports', value: data?.reports, icon: FileText },
    { label: 'Revenue', value: `$${data?.revenue?.toFixed(0) || 0}`, icon: DollarSign },
  ];

  return (
    <>
      <DashboardHeader title="Platform Overview" />
      <div className="p-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{isLoading ? '...' : stat.value ?? 0}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {data?.planBreakdown && (
          <Card className="mt-8">
            <CardHeader><CardTitle>Subscription Plans</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-8">
                {Object.entries(data.planBreakdown).map(([plan, count]) => (
                  <div key={plan}>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-sm text-muted-foreground">{plan}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
