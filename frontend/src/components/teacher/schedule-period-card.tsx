'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/lib/api';

interface SchedulePeriod {
  id: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  class: { id: string; name: string; section: string };
  subject: { id: string; name: string };
  reports: Array<{ id: string; isCompleted: boolean }>;
}

export function SchedulePeriodCard({ period }: { period: SchedulePeriod }) {
  const [description, setDescription] = useState('');
  const [homework, setHomework] = useState('');
  const queryClient = useQueryClient();
  const isCompleted = period.reports.length > 0 && period.reports[0].isCompleted;

  const submitMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/reports', {
        classId: period.class.id,
        subjectId: period.subject.id,
        schedulePeriodId: period.id,
        topicCovered: description.slice(0, 100) || 'Class session',
        description,
        homework,
        attendance: 'PRESENT',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['today-schedule'] });
      toast.success('Report submitted successfully!');
      setDescription('');
      setHomework('');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="grid gap-4 p-6 lg:grid-cols-[240px_1fr_140px] lg:items-start">
        {/* Left */}
        <div className="space-y-3">
          <Badge className="text-sm font-bold">P{period.periodNumber}</Badge>
          <div>
            <p className="text-lg font-semibold">
              {period.class.name}{period.class.section}
            </p>
            <p className="text-muted-foreground">{period.subject.name}</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {period.startTime} – {period.endTime}
          </p>
        </div>

        {/* Center */}
        <div className="space-y-3">
          <Textarea
            placeholder="What was taught in this class today?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[120px] resize-none text-base"
            disabled={isCompleted}
          />
          <Textarea
            placeholder="Homework assigned (optional)"
            value={homework}
            onChange={(e) => setHomework(e.target.value)}
            className="min-h-[60px] resize-none"
            disabled={isCompleted}
          />
        </div>

        {/* Right */}
        <div className="flex flex-col items-center justify-center gap-3">
          {isCompleted ? (
            <div className="flex flex-col items-center gap-2 text-green-600">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <Check className="h-6 w-6" />
              </div>
              <span className="text-sm font-medium">Completed</span>
            </div>
          ) : (
            <Button
              onClick={() => submitMutation.mutate()}
              disabled={!description.trim() || submitMutation.isPending}
              className="w-full gap-2"
            >
              <Send className="h-4 w-4" />
              {submitMutation.isPending ? 'Submitting...' : 'Submit'}
            </Button>
          )}
          <Badge variant={isCompleted ? 'success' : 'secondary'}>
            {isCompleted ? 'Done' : 'Pending'}
          </Badge>
        </div>
      </div>
    </motion.div>
  );
}
