import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { FileCategory, FileItem, StorageStats } from './types';

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'files.json');
const HISTORY_FILE = path.join(DATA_DIR, 'search-history.json');
const COMPARISONS_FILE = path.join(DATA_DIR, 'comparisons.json');
export const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function categorizeMime(mimeType: string, filename: string): FileCategory {
  const lower = mimeType.toLowerCase();
  const ext = path.extname(filename).toLowerCase();

  if (lower.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(ext)) {
    return 'image';
  }
  if (lower.startsWith('video/') || ['.mp4', '.mov', '.avi', '.mkv', '.webm'].includes(ext)) {
    return 'video';
  }
  if (lower.startsWith('audio/') || ['.mp3', '.wav', '.aac', '.m4a', '.flac'].includes(ext)) {
    return 'audio';
  }
  if (
    lower.includes('pdf') ||
    lower.includes('document') ||
    lower.includes('text') ||
    lower.includes('spreadsheet') ||
    lower.includes('presentation') ||
    ['.pdf', '.doc', '.docx', '.txt', '.md', '.csv', '.xlsx', '.pptx'].includes(ext)
  ) {
    return 'document';
  }
  return 'other';
}

function createSeedData(): FileItem[] {
  const now = new Date().toISOString();
  const docsFolderId = 'folder-docs';
  const mediaFolderId = 'folder-media';

  return [
    {
      id: docsFolderId,
      name: 'Documents',
      type: 'folder',
      category: 'folder',
      mimeType: 'inode/directory',
      size: 0,
      parentId: null,
      starred: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: mediaFolderId,
      name: 'Media Assets',
      type: 'folder',
      category: 'folder',
      mimeType: 'inode/directory',
      size: 0,
      parentId: null,
      starred: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'file-welcome',
      name: 'Welcome to Filevia.txt',
      type: 'file',
      category: 'document',
      mimeType: 'text/plain',
      size: 1024,
      parentId: null,
      starred: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'file-roadmap',
      name: 'Q4-Product-Roadmap.pdf',
      type: 'file',
      category: 'document',
      mimeType: 'application/pdf',
      size: 2457600,
      parentId: docsFolderId,
      starred: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'file-hero',
      name: 'Brand-Banner.png',
      type: 'file',
      category: 'image',
      mimeType: 'image/png',
      size: 1843200,
      parentId: mediaFolderId,
      starred: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function readItems(): FileItem[] {
  ensureDirs();
  if (!fs.existsSync(DATA_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as FileItem[];
}

export function writeItems(items: FileItem[]): void {
  ensureDirs();
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export function createFolder(name: string, parentId: string | null): FileItem {
  const items = readItems();
  const now = new Date().toISOString();
  const folder: FileItem = {
    id: crypto.randomUUID(),
    name: name.trim(),
    type: 'folder',
    category: 'folder',
    mimeType: 'inode/directory',
    size: 0,
    parentId: parentId || null,
    starred: false,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(folder);
  writeItems(items);
  return folder;
}

export function addUploadedFile(params: {
  originalName: string;
  mimeType: string;
  size: number;
  storageName: string;
  parentId: string | null;
}): FileItem {
  const items = readItems();
  const now = new Date().toISOString();
  const item: FileItem = {
    id: crypto.randomUUID(),
    name: params.originalName,
    type: 'file',
    category: categorizeMime(params.mimeType, params.originalName),
    mimeType: params.mimeType || 'application/octet-stream',
    size: params.size,
    parentId: params.parentId || null,
    starred: false,
    storageName: params.storageName,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(item);
  writeItems(items);
  return item;
}

export function addNamedDocument(params: {
  name: string;
  category?: FileCategory;
  parentId?: string | null;
}): FileItem {
  const items = readItems();
  const now = new Date().toISOString();
  const cleanName = params.name.trim();
  const item: FileItem = {
    id: crypto.randomUUID(),
    name: cleanName,
    type: 'file',
    category: params.category || categorizeMime('application/pdf', cleanName),
    mimeType: cleanName.endsWith('.png')
      ? 'image/png'
      : cleanName.endsWith('.jpg') || cleanName.endsWith('.jpeg')
        ? 'image/jpeg'
        : 'application/pdf',
    size: 2048,
    parentId: params.parentId ?? null,
    starred: true,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(item);
  writeItems(items);
  return item;
}

export function computeStats(maxStorageBytes: number): StorageStats {
  const items = readItems();
  const byCategory: StorageStats['byCategory'] = {
    image: { count: 0, bytes: 0 },
    document: { count: 0, bytes: 0 },
    video: { count: 0, bytes: 0 },
    audio: { count: 0, bytes: 0 },
    other: { count: 0, bytes: 0 },
  };

  let usedBytes = 0;
  let fileCount = 0;
  let folderCount = 0;

  for (const item of items) {
    if (item.type === 'folder') {
      folderCount += 1;
    } else {
      fileCount += 1;
      usedBytes += item.size;
      const cat = item.category === 'folder' ? 'other' : item.category;
      byCategory[cat].count += 1;
      byCategory[cat].bytes += item.size;
    }
  }

  return {
    totalBytes: maxStorageBytes,
    usedBytes,
    fileCount,
    folderCount,
    byCategory,
  };
}

export function readSearchHistory(): string[] {
  ensureDirs();
  if (!fs.existsSync(HISTORY_FILE)) {
    const initial = ['Welcome', 'Roadmap', 'Brand-Banner'];
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
  return JSON.parse(raw) as string[];
}

export function addSearchHistory(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return readSearchHistory();
  const current = readSearchHistory().filter(
    (item) => item.toLowerCase() !== trimmed.toLowerCase()
  );
  const updated = [trimmed, ...current].slice(0, 10);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}

export function removeSearchHistory(query?: string): string[] {
  ensureDirs();
  if (!query) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  const updated = readSearchHistory().filter(
    (item) => item.toLowerCase() !== query.trim().toLowerCase()
  );
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}

export function searchDocumentsInDb(query: string): {
  items: FileItem[];
  suggestions: string[];
} {
  const allItems = readItems();
  const q = query.trim().toLowerCase();

  if (!q) {
    const suggestions = Array.from(new Set(allItems.map((item) => item.name))).slice(0, 6);
    return { items: allItems, suggestions };
  }

  const matches = allItems
    .filter((item) => item.name.toLowerCase().includes(q))
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  const suggestions = Array.from(
    new Set(
      allItems
        .filter((item) => item.name.toLowerCase().includes(q))
        .map((item) => item.name)
    )
  ).slice(0, 6);

  return { items: matches, suggestions };
}

export interface SavedComparison {
  id: string;
  docASlug: string;
  docAName: string;
  docBSlug: string;
  docBName: string;
  createdAt: string;
}

export function readComparisons(): SavedComparison[] {
  ensureDirs();
  if (!fs.existsSync(COMPARISONS_FILE)) {
    fs.writeFileSync(COMPARISONS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  const raw = fs.readFileSync(COMPARISONS_FILE, 'utf-8');
  return JSON.parse(raw) as SavedComparison[];
}

export function addComparison(params: {
  docASlug: string;
  docAName: string;
  docBSlug: string;
  docBName: string;
}): SavedComparison {
  const current = readComparisons();
  const entry: SavedComparison = {
    id: crypto.randomUUID(),
    docASlug: params.docASlug,
    docAName: params.docAName,
    docBSlug: params.docBSlug,
    docBName: params.docBName,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...current].slice(0, 20);
  fs.writeFileSync(COMPARISONS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return entry;
}

export function deleteComparisonById(id: string): SavedComparison[] {
  const updated = readComparisons().filter((item) => item.id !== id);
  fs.writeFileSync(COMPARISONS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}
