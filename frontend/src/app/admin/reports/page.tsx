'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient, getExportUrl } from '@/lib/api';

interface Report {
  id: string;
  topicCovered: string;
  description: string;
  attendance: string;
  reportDate: string;
  teacher: { name: string };
  class: { name: string; section: string };
  subject: { name: string };
}

interface TeacherOption {
  id: string;
  name: string;
}

export default function AdminReportsPage() {
  const [search, setSearch] = useState('');
  const [teacherId, setTeacherId] = useState('');

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => apiClient.get<TeacherOption[]>('/teachers'),
  });

  const { data: reports, isLoading } = useQuery({
    queryKey: ['reports', teacherId, search],
    queryFn: () => apiClient.get<Report[]>(`/reports?teacherId=${teacherId}&search=${encodeURIComponent(search)}`),
  });

  return (
    <>
      <DashboardHeader title="Reports" />
      <div className="p-8">
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
          >
            <option value="">Select Teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
            ))}
          </select>
          <Input
            placeholder="Search reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="mb-6 flex gap-3">
          <a href={getExportUrl('/reports/export/csv', teacherId ? { teacherId } : undefined)} target="_blank" rel="noopener noreferrer">
            <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
          </a>
          <a href={getExportUrl('/reports/export/pdf', teacherId ? { teacherId } : undefined)} target="_blank" rel="noopener noreferrer">
            <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export PDF</Button>
          </a>
        </div>

        <div className="space-y-3">
          {!teacherId ? (
            <p className="text-muted-foreground">Select a teacher to view submitted reports.</p>
          ) : isLoading ? (
            <p>Loading...</p>
          ) : reports?.map((report) => (
            <Card key={report.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{report.topicCovered}</p>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{report.description}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {report.teacher.name} · {report.class.name} {report.class.section} · {report.subject.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{report.attendance}</Badge>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {new Date(report.reportDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
