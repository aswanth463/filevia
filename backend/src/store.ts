import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { FileCategory, FileItem, StorageStats } from './types';

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'files.json');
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
