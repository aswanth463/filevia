import { Platform } from 'react-native';
import { FileItem, StorageStats } from '@/types/file';

const DEFAULT_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

let currentBaseUrl = process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

export function setApiBaseUrl(url: string): void {
  currentBaseUrl = url.replace(/\/+$/, '');
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${currentBaseUrl}${path}`, init);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function checkHealth(): Promise<{ status: string; service: string; timestamp: string }> {
  return request('/health');
}

export async function fetchFiles(params?: {
  folderId?: string | null;
  search?: string;
  starred?: boolean;
  category?: string;
  type?: 'file' | 'folder';
}): Promise<FileItem[]> {
  const query = new URLSearchParams();
  if (params?.folderId !== undefined) {
    query.set('folderId', params.folderId ?? 'root');
  }
  if (params?.search) {
    query.set('search', params.search);
  }
  if (params?.starred) {
    query.set('starred', 'true');
  }
  if (params?.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params?.type) {
    query.set('type', params.type);
  }
  const qs = query.toString();
  const data = await request<{ items: FileItem[] }>(`/api/files${qs ? `?${qs}` : ''}`);
  return data.items;
}

export async function fetchFileById(id: string): Promise<FileItem> {
  const data = await request<{ item: FileItem }>(`/api/files/${id}`);
  return data.item;
}

export async function createFolder(name: string, parentId: string | null): Promise<FileItem> {
  const data = await request<{ item: FileItem }>('/api/folders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId }),
  });
  return data.item;
}

export async function uploadFile(params: {
  uri: string;
  name: string;
  mimeType?: string;
  parentId?: string | null;
  file?: File;
}): Promise<FileItem> {
  const formData = new FormData();
  if (params.parentId) {
    formData.append('parentId', params.parentId);
  }

  if (Platform.OS === 'web' && params.file) {
    formData.append('file', params.file, params.name);
  } else {
    formData.append('file', {
      uri: params.uri,
      name: params.name,
      type: params.mimeType || 'application/octet-stream',
    } as unknown as Blob);
  }

  const data = await request<{ item: FileItem }>('/api/files/upload', {
    method: 'POST',
    body: formData,
  });
  return data.item;
}

export async function updateFile(
  id: string,
  updates: { name?: string; starred?: boolean }
): Promise<FileItem> {
  const data = await request<{ item: FileItem }>(`/api/files/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return data.item;
}

export async function deleteFile(id: string): Promise<void> {
  await request(`/api/files/${id}`, { method: 'DELETE' });
}

export async function fetchStats(): Promise<StorageStats> {
  return request<StorageStats>('/api/stats');
}

export function getDownloadUrl(id: string): string {
  return `${currentBaseUrl}/api/files/${id}/download`;
}

export async function searchDocuments(query: string): Promise<{
  items: FileItem[];
  suggestions: string[];
}> {
  const qs = new URLSearchParams({ q: query }).toString();
  return request(`/api/search?${qs}`);
}

export async function fetchSearchHistory(): Promise<{
  history: string[];
  suggestions: string[];
}> {
  return request('/api/search/history');
}

export async function saveSearchHistory(query: string): Promise<string[]> {
  const data = await request<{ history: string[] }>('/api/search/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  return data.history;
}

export async function clearSearchHistory(query?: string): Promise<string[]> {
  const qs = query ? `?${new URLSearchParams({ q: query }).toString()}` : '';
  const data = await request<{ history: string[] }>(`/api/search/history${qs}`, {
    method: 'DELETE',
  });
  return data.history;
}

export async function saveNamedDocument(name: string, parentId?: string | null): Promise<FileItem> {
  const data = await request<{ item: FileItem }>('/api/files/named', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId: parentId ?? null }),
  });
  return data.item;
}

export interface SavedComparison {
  id: string;
  docASlug: string;
  docAName: string;
  docBSlug: string;
  docBName: string;
  createdAt: string;
}

export async function fetchComparisons(): Promise<SavedComparison[]> {
  const data = await request<{ items: SavedComparison[] }>('/api/comparisons');
  return data.items;
}

export async function saveComparison(payload: {
  docASlug: string;
  docAName: string;
  docBSlug: string;
  docBName: string;
}): Promise<SavedComparison> {
  const data = await request<{ item: SavedComparison }>('/api/comparisons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return data.item;
}

export async function deleteComparison(id: string): Promise<SavedComparison[]> {
  const data = await request<{ items: SavedComparison[] }>(`/api/comparisons/${id}`, {
    method: 'DELETE',
  });
  return data.items;
}
