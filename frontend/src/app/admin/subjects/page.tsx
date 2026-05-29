'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Search, Trash2, BookOpen } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';

interface Subject {
  id: string;
  name: string;
  code?: string | null;
}

export default function AdminSubjectsPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', code: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: subjects, isLoading } = useQuery({
    queryKey: ['subjects', search],
    queryFn: () => apiClient.get<Subject[]>(`/subjects?search=${search}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => apiClient.post('/subjects', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      toast.success('Subject created');
      setOpen(false);
      setForm({ name: '', code: '' });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/subjects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      toast.success('Subject deleted');
      setDeleteId(null);
    },
    onError: (e: Error) => {
      toast.error(e.message);
      setDeleteId(null);
    },
  });

  const filtered = subjects?.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.code?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <>
      <DashboardHeader title="Subjects" />
      <div className="p-8">

        {/* Toolbar */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm({ name: '', code: '' }); }}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Subject</Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader><DialogTitle>Add Subject</DialogTitle></DialogHeader>
              <form
                onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}
                className="space-y-4 pt-2"
              >
                <div>
                  <Label>Subject Name <span className="text-destructive">*</span></Label>
                  <Input
                    placeholder="e.g. Mathematics"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Code <span className="text-muted-foreground text-xs">(optional)</span></Label>
                  <Input
                    placeholder="e.g. MATH101"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create Subject'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        {!isLoading && subjects && (
          <p className="mb-4 text-sm text-muted-foreground">
            {subjects.length} subject{subjects.length !== 1 ? 's' : ''} total
          </p>
        )}

        {/* List */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-20 w-full" />)
          ) : filtered?.length === 0 ? (
            <div className="col-span-3 flex flex-col items-center justify-center py-20 text-center">
              <BookOpen className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground">
                {search ? 'No subjects match your search' : 'No subjects yet. Add your first one!'}
              </p>
            </div>
          ) : (
            filtered?.map((subject) => (
              <Card key={subject.id} className="group">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <BookOpen className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium leading-tight">{subject.name}</p>
                      {subject.code && (
                        <p className="text-xs text-muted-foreground">{subject.code}</p>
                      )}
                    </div>
                  </div>

                  {/* Delete — confirm inline */}
                  {deleteId === subject.id ? (
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate(subject.id)}
                        disabled={deleteMutation.isPending}
                      >
                        {deleteMutation.isPending ? '...' : 'Yes'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteId(null)}>
                        No
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteId(subject.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </>
  );
}