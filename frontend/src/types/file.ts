export type FileCategory = 'folder' | 'image' | 'document' | 'video' | 'audio' | 'other';

export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  category: FileCategory;
  mimeType: string;
  size: number;
  parentId: string | null;
  starred: boolean;
  storageName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageStats {
  totalBytes: number;
  usedBytes: number;
  fileCount: number;
  folderCount: number;
  byCategory: Record<Exclude<FileCategory, 'folder'>, { count: number; bytes: number }>;
}
