import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ReportEntryPayload {
  classId: string;
  subjectId: string;
  description: string;
  isCompleted?: boolean;
}

export interface DraftEntry extends ReportEntryPayload {
  localId: string;
}

interface ReportDraftState {
  entries: DraftEntry[];
  lastSavedAt: string | null;
  setEntries: (entries: DraftEntry[]) => void;
  addEntry: () => void;
  updateEntry: (localId: string, patch: Partial<DraftEntry>) => void;
  removeEntry: (localId: string) => void;
  clearDraft: () => void;
  loadFromServer: (entries: ReportEntryPayload[]) => void;
}

const emptyEntry = (): DraftEntry => ({
  localId: crypto.randomUUID(),
  classId: '',
  subjectId: '',
  description: '',
  isCompleted: false,
});

export const useReportDraftStore = create<ReportDraftState>()(
  persist(
    (set, get) => ({
      entries: [emptyEntry()],
      lastSavedAt: null,
      setEntries: (entries) => set({ entries }),
      addEntry: () => set({ entries: [...get().entries, emptyEntry()] }),
      updateEntry: (localId, patch) =>
        set({
          entries: get().entries.map((e) =>
            e.localId === localId ? { ...e, ...patch } : e
          ),
        }),
      removeEntry: (localId) => {
        const next = get().entries.filter((e) => e.localId !== localId);
        set({ entries: next.length ? next : [emptyEntry()] });
      },
      clearDraft: () => set({ entries: [emptyEntry()], lastSavedAt: null }),
      loadFromServer: (entries) =>
        set({
          entries: entries.length
            ? entries.map((e) => ({ ...e, localId: crypto.randomUUID() }))
            : [emptyEntry()],
        }),
    }),
    { name: 'teacher-report-draft' }
  )
);

export function entriesToPayload(entries: DraftEntry[]): ReportEntryPayload[] {
  return entries
    .filter((e) => e.classId && e.subjectId && e.description.trim())
    .map(({ classId, subjectId, description, isCompleted }) => ({
      classId,
      subjectId,
      description: description.trim(),
      isCompleted: isCompleted ?? false,
    }));
}
