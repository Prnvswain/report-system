'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiClient } from '@/lib/api';
import {
  useReportDraftStore,
  entriesToPayload,
} from '@/store/report-draft-store';

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface SubjectOption {
  id: string;
  name: string;
}

export function DailyReportForm() {
  const queryClient = useQueryClient();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    entries,
    addEntry,
    updateEntry,
    removeEntry,
    clearDraft,
    loadFromServer,
  } = useReportDraftStore();

  const { data: classes } = useQuery({
    queryKey: ['teacher-classes'],
    queryFn: () => apiClient.get<ClassOption[]>('/reports/classes'),
  });

  const { data: subjects } = useQuery({
    queryKey: ['teacher-subjects'],
    queryFn: () => apiClient.get<SubjectOption[]>('/reports/subjects'),
  });

  const { data: serverDraft } = useQuery({
    queryKey: ['today-draft'],
    queryFn: () =>
      apiClient.get<{
        status: string;
        entries: Array<{
          classId: string;
          subjectId: string;
          description: string;
          isCompleted: boolean;
        }>;
      } | null>('/reports/draft/today'),
  });

  useEffect(() => {
    if (serverDraft?.status === 'DRAFT' && serverDraft.entries?.length) {
      loadFromServer(serverDraft.entries);
    }
  }, [serverDraft, loadFromServer]);

  const saveDraftMutation = useMutation({
    mutationFn: (payload: ReturnType<typeof entriesToPayload>) =>
      apiClient.post('/reports/save-draft', { entries: payload }),
    onError: (e: Error) => toast.error(e.message),
  });

  const debouncedSave = useCallback(
    (payload: ReturnType<typeof entriesToPayload>) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        if (payload.length > 0) saveDraftMutation.mutate(payload);
      }, 1500);
    },
    [saveDraftMutation]
  );

  useEffect(() => {
    const payload = entriesToPayload(entries);
    if (payload.length > 0) debouncedSave(payload);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [entries, debouncedSave]);

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload = entriesToPayload(entries);
      if (!payload.length) {
        throw new Error('Add at least one complete entry before submitting');
      }
      return apiClient.post('/reports/submit', { entries: payload });
    },
    onSuccess: () => {
      clearDraft();
      queryClient.invalidateQueries({ queryKey: ['today-draft'] });
      queryClient.invalidateQueries({ queryKey: ['my-reports'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Report submitted successfully!');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (serverDraft?.status === 'SUBMITTED') {
    return (
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="flex items-center gap-4 p-8">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          <div>
            <p className="text-lg font-semibold">Today&apos;s report submitted</p>
            <p className="text-sm text-muted-foreground">
              You can view it in My Reports. Come back tomorrow for a new report.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {entries.map((entry, index) => (
        <Card key={entry.localId}>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Entry {index + 1}
              </span>
              {entries.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEntry(entry.localId)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select
                  value={entry.classId || undefined}
                  onValueChange={(v) => updateEntry(entry.localId, { classId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select
                  value={entry.subjectId || undefined}
                  onValueChange={(v) => updateEntry(entry.localId, { subjectId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects?.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="What did you cover today?"
                value={entry.description}
                onChange={(e) =>
                  updateEntry(entry.localId, { description: e.target.value })
                }
                rows={3}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={entry.isCompleted}
                onChange={(e) =>
                  updateEntry(entry.localId, { isCompleted: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="text-sm">Lesson completed</span>
            </label>
          </CardContent>
        </Card>
      ))}

      <Button type="button" variant="outline" onClick={addEntry} className="w-full">
        <Plus className="mr-2 h-4 w-4" /> Add another entry
      </Button>

      <div className="fixed bottom-0 left-64 right-0 z-30 border-t border-border bg-card/95 p-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl justify-end gap-3">
          {saveDraftMutation.isPending && (
            <span className="flex items-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving draft...
            </span>
          )}
          <Button
            size="lg"
            onClick={() => submitMutation.mutate()}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
              </>
            ) : (
              'Submit Report'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
