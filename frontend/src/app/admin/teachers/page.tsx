'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Search, Check, Ban, RotateCcw } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';

interface Teacher {
  id: string;
  name: string;
  email: string;
  status: string;
  phone?: string;
  teacherProfile?: { subject?: string };
}

interface TeacherReport {
  id: string;
  topicCovered: string;
  description: string;
  reportDate: string;
  class: { name: string; section: string };
}

export default function AdminTeachersPage() {
  const [search, setSearch] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', subject: '', phone: '' });
  const queryClient = useQueryClient();

  const { data: teachers, isLoading } = useQuery({
    queryKey: ['teachers', search],
    queryFn: () => apiClient.get<Teacher[]>(`/teachers?search=${search}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => apiClient.post('/teachers', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher created');
      setOpen(false);
      setForm({ name: '', email: '', password: '', subject: '', phone: '' });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/teachers/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher approved');
    },
  });

  const disableMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/teachers/${id}/disable`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher disabled');
    },
  });

  const enableMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/teachers/${id}/enable`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher re-enabled');
    },
  });

  const { data: selectedReports = [] } = useQuery({
    queryKey: ['teacher-reports', selectedTeacherId],
    queryFn: () => apiClient.get<TeacherReport[]>(`/reports?teacherId=${selectedTeacherId}`),
    enabled: Boolean(selectedTeacherId),
  });

  const statusLabel = (status: string) => {
    if (status === 'ACTIVE') return 'Active';
    if (status === 'PENDING') return 'Pending';
    return 'Disabled';
  };

  return (
    <>
      <DashboardHeader title="Teachers" />
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Teacher</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Teacher</DialogTitle></DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
                <div><Label>Password</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
                <div><Label>Subject</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
                <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>Create Teacher</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)
          ) : teachers?.map((teacher) => (
            <Card
              key={teacher.id}
              className="cursor-pointer transition-colors hover:border-primary/40"
              onClick={() => setSelectedTeacherId(teacher.id)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{teacher.name}</p>
                  <p className="text-sm text-muted-foreground">{teacher.email} · {teacher.teacherProfile?.subject || 'No subject'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={teacher.status === 'ACTIVE' ? 'success' : teacher.status === 'PENDING' ? 'warning' : 'secondary'}>
                    {statusLabel(teacher.status)}
                  </Badge>
                  {teacher.status === 'PENDING' && (
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); approveMutation.mutate(teacher.id); }}>
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  {teacher.status === 'ACTIVE' && (
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); disableMutation.mutate(teacher.id); }}>
                      <Ban className="h-4 w-4" />
                    </Button>
                  )}
                  {teacher.status === 'DISABLED' && (
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); enableMutation.mutate(teacher.id); }}>
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedTeacherId && (
          <Card className="mt-6">
            <CardContent className="p-4">
              <p className="mb-3 font-medium">Submitted reports</p>
              <div className="space-y-2">
                {selectedReports.length ? selectedReports.map((report) => (
                  <div key={report.id} className="rounded-md border border-border p-3">
                    <p className="font-medium">{report.topicCovered}</p>
                    <p className="text-sm text-muted-foreground">{report.class.name} {report.class.section}</p>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{report.description}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(report.reportDate).toLocaleDateString()}</p>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No reports found for this teacher.</p>}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
