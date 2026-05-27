'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api';

interface ClassItem {
  id: string;
  name: string;
  section: string;
  classSubjects: Array<{ subject: { name: string } }>;
  teachers: Array<{ teacherProfile: { user: { name: string } } }>;
}

export default function AdminClassesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', section: '' });
  const queryClient = useQueryClient();

  const { data: classes, isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: () => apiClient.get<ClassItem[]>('/classes'),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => apiClient.post('/classes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Class created');
      setOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/classes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Class deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <DashboardHeader title="Classes" />
      <div className="p-8">
        <div className="mb-6 flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Class</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Class</DialogTitle></DialogHeader>
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
                <div><Label>Class Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="10" required /></div>
                <div><Label>Section</Label><Input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} placeholder="A" required /></div>
                <Button type="submit" className="w-full">Create Class</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <p>Loading...</p>
          ) : classes?.map((cls) => (
            <Card key={cls.id} className="transition-colors hover:border-primary/40">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">{cls.name} {cls.section}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => deleteMutation.mutate(cls.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Subjects: {cls.classSubjects.map((s) => s.subject.name).join(', ') || 'None'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Teachers: {cls.teachers.map((t) => t.teacherProfile.user.name).join(', ') || 'None assigned'}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
