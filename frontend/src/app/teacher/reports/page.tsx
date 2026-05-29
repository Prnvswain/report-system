'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/lib/api';

interface PeriodSchedule {
  id: string;
  periodNumber: number;
  class: { id: string; name: string; section: string };
  subject: { id: string; name: string };
}

interface ReportRow {
  id: string;
  period: number;
  classId: string;
  subjectId: string;
  schedulePeriodId?: string;
  description: string;
  completed: boolean;
}

export default function TeacherReportsPage() {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [seeded, setSeeded] = useState(false);

  const { data: periods = [] } = useQuery({
    queryKey: ['today-schedule'],
    queryFn: () => apiClient.get<PeriodSchedule[]>('/schedules/today'),
  });

  const classesById = useMemo(
    () =>
      periods.reduce<Record<string, { id: string; name: string; section: string; subjectId: string }>>((acc, period) => {
        acc[period.class.id] = {
          id: period.class.id,
          name: period.class.name,
          section: period.class.section,
          subjectId: period.subject.id,
        };
        return acc;
      }, {}),
    [periods]
  );

  useEffect(() => {
    if (seeded) return;
    const defaultRows = Array.from({ length: 7 }, (_, index) => {
      const periodNumber = index + 1;
      const scheduled = periods.find((p) => p.periodNumber === periodNumber);
      return {
        id: `${periodNumber}-${Date.now()}-${index}`,
        period: periodNumber,
        classId: scheduled?.class.id || '',
        subjectId: scheduled?.subject.id || '',
        schedulePeriodId: scheduled?.id,
        description: '',
        completed: false,
      };
    });
    setRows(defaultRows);
    setSeeded(true);
  }, [periods, seeded]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const validRows = rows.filter((row) => row.classId && row.subjectId && row.description.trim());
      await Promise.all(
        validRows.map((row) =>
          apiClient.post('/reports', {
            classId: row.classId,
            subjectId: row.subjectId,
            schedulePeriodId: row.schedulePeriodId,
            topicCovered: `Period ${row.period}`,
            description: row.description.trim(),
            attendance: 'PRESENT',
            isCompleted: row.completed,
          })
        )
      );
      return validRows.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['today-schedule'] });
      queryClient.invalidateQueries({ queryKey: ['my-reports'] });
      toast.success(`${count} report${count === 1 ? '' : 's'} submitted`);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateRow = (rowId: string, patch: Partial<ReportRow>) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const next = { ...row, ...patch };
        if (patch.classId !== undefined) {
          const cls = classesById[patch.classId];
          const defaultSubject = cls?.subjectId || '';
          return {
            ...next,
            subjectId: defaultSubject,
          };
        }
        return next;
      })
    );
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `extra-${Date.now()}`,
        period: 1,
        classId: '',
        subjectId: '',
        description: '',
        completed: false,
      },
    ]);
  };

  const deleteRow = (rowId: string) => {
    setRows((prev) => prev.filter((row) => row.id !== rowId));
  };

  return (
    <>
      <DashboardHeader title="Today&apos;s Report" />
      <div className="p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Report Submission</CardTitle>
            <Button variant="outline" onClick={addRow}>
              <Plus className="mr-2 h-4 w-4" /> Add Row
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {rows.map((row) => (
              <div
                key={row.id}
                className="rounded-lg border border-border p-4 transition-colors hover:border-primary/40"
              >
                <div className="grid gap-4 md:grid-cols-[120px_220px_1fr_140px_120px] md:items-start">
                  <div>
                    <Label>Period</Label>
                    <select
                      className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      value={row.period}
                      onChange={(e) => updateRow(row.id, { period: Number(e.target.value) })}
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((periodNumber) => (
                        <option key={periodNumber} value={periodNumber}>
                          {periodNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Class</Label>
                    <select
                      className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      value={row.classId}
                      onChange={(e) => updateRow(row.id, { classId: e.target.value })}
                    >
                      <option value="">Select class</option>
                      {Object.values(classesById).map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} {cls.section}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      className="mt-1 min-h-[88px]"
                      placeholder="Enter class report details"
                      value={row.description}
                      onChange={(e) => updateRow(row.id, { description: e.target.value })}
                    />
                  </div>
                  <div className="md:pt-6">
                    <label className="flex h-10 items-center gap-2 rounded-md border border-input px-3 text-sm">
                      <input
                        type="checkbox"
                        checked={row.completed}
                        onChange={(e) => updateRow(row.id, { completed: e.target.checked })}
                      />
                      Completed
                    </label>
                  </div>
                  <div className="md:pt-6">
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-destructive hover:text-destructive"
                      onClick={() => deleteRow(row.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-end">
              <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'Submitting...' : "Submit Today&apos;s Report"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <p className="mt-3 text-sm text-muted-foreground">
          Fixed periods 1 to 7. Rows with empty class or description are skipped on submit.
        </p>
      </div>
    </>
  );
}
