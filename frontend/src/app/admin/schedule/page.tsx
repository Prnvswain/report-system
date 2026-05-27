'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Upload, Calendar, Plus } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { apiClient, uploadFile } from '@/lib/api';

interface Schedule {
  id: string;
  name: string;
  isActive: boolean;
  _count: { periods: number };
  periods?: Array<{
    day: string;
    periodNumber: number;
    startTime: string;
    endTime: string;
    class: { name: string; section: string };
    subject: { name: string };
    teacherProfile: { user: { name: string } };
  }>;
}

interface PreviewRow {
  day: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  classId?: string;
  subjectId?: string;
  teacherProfileId?: string;
  valid?: boolean;
}

interface PeriodInput {
  day: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  classId: string;
  subjectId: string;
  teacherProfileId: string;
}

export default function AdminSchedulePage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ preview: unknown[]; errors: string[] } | null>(null);
  const queryClient = useQueryClient();

  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => apiClient.get<Schedule[]>('/schedules'),
  });

  const { data: activeSchedule } = useQuery({
    queryKey: ['active-schedule'],
    queryFn: () => apiClient.get<Schedule | null>('/schedules/active'),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadFile<{ preview: unknown[]; errors: string[] }>('/schedules/upload/preview', file),
    onSuccess: (data) => {
      setPreview(data);
      if (data.errors?.length) toast.warning(`${data.errors.length} validation errors found`);
      else toast.success('File parsed successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const confirmMutation = useMutation({
    mutationFn: (periods: PeriodInput[]) =>
      apiClient.post('/schedules/upload/confirm', { name: 'Imported Schedule', periods }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['active-schedule'] });
      toast.success('Schedule imported');
      setPreview(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleConfirmImport = () => {
    if (!preview) return;
    const periods: PeriodInput[] = (preview.preview as PreviewRow[])
      .filter((p) => p.valid && p.classId && p.subjectId && p.teacherProfileId)
      .map((p) => ({
        day: p.day,
        periodNumber: p.periodNumber,
        startTime: p.startTime,
        endTime: p.endTime,
        classId: p.classId!,
        subjectId: p.subjectId!,
        teacherProfileId: p.teacherProfileId!,
      }));
    if (!periods.length) {
      toast.error('No valid rows to import');
      return;
    }
    confirmMutation.mutate(periods);
  };

  return (
    <>
      <DashboardHeader title="Schedule Management" />
      <div className="p-8">
        <Tabs defaultValue="view">
          <TabsList>
            <TabsTrigger value="view">View Schedules</TabsTrigger>
            <TabsTrigger value="upload">Upload CSV/Excel</TabsTrigger>
          </TabsList>

          <TabsContent value="view" className="mt-6">
            {activeSchedule && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Active: {activeSchedule.name}
                    <Badge variant="success">Active</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {activeSchedule.periods?.slice(0, 10).map((p, i) => (
                      <div key={i} className="flex items-center gap-4 rounded-lg border border-border p-3 text-sm">
                        <Badge>{p.day}</Badge>
                        <span>P{p.periodNumber}</span>
                        <span>{p.startTime} - {p.endTime}</span>
                        <span>{p.class.name} {p.class.section}</span>
                        <span>{p.subject.name}</span>
                        <span className="text-muted-foreground">{p.teacherProfile.user.name}</span>
                      </div>
                    ))}
                    {(activeSchedule.periods?.length || 0) > 10 && (
                      <p className="text-sm text-muted-foreground">+{(activeSchedule.periods?.length || 0) - 10} more periods</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {schedules?.map((s) => (
                <Card key={s.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-sm text-muted-foreground">{s._count.periods} periods</p>
                      </div>
                      {s.isActive && <Badge variant="success">Active</Badge>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="upload" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Timetable</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  CSV columns: day, periodNumber, startTime, endTime, class, section, subject, teacherEmail
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadMutation.mutate(file);
                  }}
                />
                <Button onClick={() => fileRef.current?.click()} disabled={uploadMutation.isPending}>
                  <Upload className="mr-2 h-4 w-4" />
                  {uploadMutation.isPending ? 'Parsing...' : 'Select File'}
                </Button>

                {preview && (
                  <div className="space-y-4">
                    {preview.errors.length > 0 && (
                      <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-400">
                        {preview.errors.slice(0, 5).map((e, i) => <p key={i}>{e}</p>)}
                      </div>
                    )}
                    <p className="text-sm">{preview.preview.filter((p: { valid?: boolean }) => p.valid).length} valid rows</p>
                    <Button
                      onClick={handleConfirmImport}
                      disabled={confirmMutation.isPending}
                    >
                      Confirm Import
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
