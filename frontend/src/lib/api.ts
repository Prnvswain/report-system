import type { ApiResponse } from '@trs/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data: ApiResponse<T> = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Request failed');
  }

  return data.data as T;
}

export const apiClient = {
  get: <T>(endpoint: string) => api<T>(endpoint),
  post: <T>(endpoint: string, body?: unknown) =>
    api<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body?: unknown) =>
    api<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(endpoint: string, body?: unknown) =>
    api<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string) => api<T>(endpoint, { method: 'DELETE' }),
};

export async function uploadFile<T>(endpoint: string, file: File, extra?: Record<string, string>) {
  const formData = new FormData();
  formData.append('file', file);
  if (extra) Object.entries(extra).forEach(([k, v]) => formData.append(k, v));

  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const data: ApiResponse<T> = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || 'Upload failed');
  return data.data as T;
}

export function getExportUrl(endpoint: string, params?: Record<string, string>) {
  const url = new URL(`${API_URL}${endpoint}`);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}
