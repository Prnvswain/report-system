'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Search, Check, Ban, Upload, Download, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';
import * as XLSX from 'xlsx';

interface Teacher {
  id: string;
  name: string;
  email: string;
  status: string;
  phone?: string;
  teacherProfile?: { subject?: string };
}

interface BulkRow {
  name: string;
  email: string;
  phone?: string;
}

interface BulkResult {
  success: boolean;
  email: string;
  name: string;
  error?: string;
}

// ── Download Excel template ──────────────────────────────────────────────────
function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    ['Name', 'Email', 'Contact No'],
    ['John Smith', 'john@school.com', '9876543210'],
    ['Jane Doe', 'jane@school.com', '9123456789'],
  ]);

  ws['!cols'] = [{ wch: 24 }, { wch: 28 }, { wch: 16 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Teachers');
  XLSX.writeFile(wb, 'teachers_import_template.xlsx');
}

// ── Parse uploaded Excel ─────────────────────────────────────────────────────
function parseExcel(file: File): Promise<BulkRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const parsed: BulkRow[] = rows
          .map((r) => ({
            name: String(r['Name'] || r['name'] || '').trim(),
            email: String(r['Email'] || r['email'] || '').trim(),
            phone: String(r['Contact No'] || r['contact no'] || r['phone'] || r['Phone'] || '').trim() || undefined,
          }))
          .filter((r) => r.name || r.email);

        resolve(parsed);
      } catch {
        reject(new Error('Failed to parse Excel file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

// ── Bulk Import Modal ────────────────────────────────────────────────────────
function BulkImportModal({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<BulkRow[]>([]);
  const [results, setResults] = useState<BulkResult[] | null>(null);
  const [parsing, setParsing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const bulkMutation = useMutation({
    mutationFn: (teachers: BulkRow[]) =>
      apiClient.post<{ results: BulkResult[]; succeeded: number; failed: number }>(
        '/teachers/bulk',
        { teachers }
      ),
    onSuccess: (data) => {
      setResults(data.results);
      if (data.succeeded > 0) {
        onSuccess();
        toast.success(`${data.succeeded} teacher${data.succeeded > 1 ? 's' : ''} imported successfully`);
      }
      if (data.failed > 0) {
        toast.error(`${data.failed} teacher${data.failed > 1 ? 's' : ''} failed to import`);
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function handleFile(file: File) {
    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      toast.error('Please upload an Excel file (.xlsx or .xls)');
      return;
    }
    setParsing(true);
    try {
      const rows = await parseExcel(file);
      if (rows.length === 0) {
        toast.error('No valid rows found in the file');
        return;
      }
      if (rows.length > 100) {
        toast.error('Maximum 100 teachers per import');
        return;
      }
      setPreview(rows);
      setResults(null);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setParsing(false);
    }
  }

  function reset() {
    setPreview([]);
    setResults(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  function handleClose(val: boolean) {
    if (!val) reset();
    setOpen(val);
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" /> Bulk Import
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bulk Import Teachers</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">

          {/* Step 1 — Template */}
          <div className="rounded-lg border bg-blue-50 p-4 dark:bg-blue-950/20">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                  Step 1 — Download Template
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  Fill in: <strong>Name</strong> (required), Email (required), Contact No (optional)
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" /> Download Template
              </Button>
            </div>
            <div className="rounded border border-blue-200 bg-white px-3 py-2 text-xs text-muted-foreground dark:bg-blue-950/40">
              Columns: <span className="font-mono">Name · Email · Contact No</span>
            </div>
          </div>

          {/* Step 2 — Upload */}
          {!results && (
            <div>
              <p className="mb-2 text-sm font-medium">Step 2 — Upload filled Excel</p>
              {preview.length === 0 ? (
                <label
                  className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-10 transition hover:border-primary"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                >
                  <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {parsing ? 'Parsing...' : 'Click or drag & drop your Excel file here'}
                  </p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                  />
                </label>
              ) : (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {preview.length} teacher{preview.length > 1 ? 's' : ''} ready to import
                    </p>
                    <Button size="sm" variant="ghost" onClick={reset}>
                      <X className="mr-1 h-3 w-3" /> Clear
                    </Button>
                  </div>
                  <div className="max-h-52 overflow-y-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 text-left">#</th>
                          <th className="px-3 py-2 text-left">Name</th>
                          <th className="px-3 py-2 text-left">Email</th>
                          <th className="px-3 py-2 text-left">Contact No</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.map((row, i) => (
                          <tr key={i} className="border-t">
                            <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                            <td className="px-3 py-2 font-medium">{row.name || <span className="text-destructive">—</span>}</td>
                            <td className="px-3 py-2">{row.email || <span className="text-destructive">—</span>}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row.phone || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Results */}
          {results && (
            <div>
              <p className="mb-2 text-sm font-medium">Import Results</p>
              <div className="max-h-60 overflow-y-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left">Name</th>
                      <th className="px-3 py-2 text-left">Email</th>
                      <th className="px-3 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-2 font-medium">{r.name}</td>
                        <td className="px-3 py-2 text-muted-foreground">{r.email}</td>
                        <td className="px-3 py-2">
                          {r.success ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle2 className="h-4 w-4" /> Imported
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-destructive">
                              <AlertCircle className="h-4 w-4" /> {r.error}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button className="mt-3 w-full" variant="outline" onClick={() => { reset(); setOpen(false); }}>
                Done
              </Button>
            </div>
          )}

          {/* Footer actions */}
          {preview.length > 0 && !results && (
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={reset} disabled={bulkMutation.isPending}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => bulkMutation.mutate(preview)}
                disabled={bulkMutation.isPending}
              >
                {bulkMutation.isPending
                  ? `Importing ${preview.length} teachers...`
                  : `Import ${preview.length} Teachers`}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AdminTeachersPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', phone: '' });
  const queryClient = useQueryClient();

  const { data: teachers, isLoading } = useQuery({
    queryKey: ['teachers', search],
    queryFn: () => apiClient.get<Teacher[]>(`/teachers?search=${search}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => apiClient.post('/teachers', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Teacher created — credentials sent to email');
      setOpen(false);
      setForm({ name: '', email: '', subject: '', phone: '' });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/teachers/${id}/approve`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); toast.success('Teacher approved'); },
  });

  const disableMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/teachers/${id}/disable`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); toast.success('Teacher disabled'); },
  });

  return (
    <>
      <DashboardHeader title="Teachers" />
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <BulkImportModal onSuccess={() => queryClient.invalidateQueries({ queryKey: ['teachers'] })} />
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Teacher</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Teacher</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
                  <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                  <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
                  <div><Label>Subject</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
                  <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                  <p className="text-xs text-muted-foreground">Password will be auto-generated and sent to the teacher's email.</p>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>Create Teacher</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)
          ) : teachers?.map((teacher) => (
            <Card key={teacher.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{teacher.name}</p>
                  <p className="text-sm text-muted-foreground">{teacher.email} · {teacher.phone || 'No phone'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={teacher.status === 'ACTIVE' ? 'success' : teacher.status === 'PENDING' ? 'warning' : 'secondary'}>
                    {teacher.status}
                  </Badge>
                  {teacher.status === 'PENDING' && (
                    <Button size="sm" variant="outline" onClick={() => approveMutation.mutate(teacher.id)}>
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  {teacher.status === 'ACTIVE' && (
                    <Button size="sm" variant="outline" onClick={() => disableMutation.mutate(teacher.id)}>
                      <Ban className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}