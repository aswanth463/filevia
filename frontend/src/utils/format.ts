import { FileCategory } from '@/types/file';

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${sizes[i]}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getCategoryMeta(category: FileCategory): {
  icon: 'folder' | 'image' | 'document-text' | 'videocam' | 'musical-notes' | 'document';
  color: string;
  bg: string;
  label: string;
} {
  switch (category) {
    case 'folder':
      return { icon: 'folder', color: '#2563EB', bg: '#DBEAFE', label: 'Folder' };
    case 'image':
      return { icon: 'image', color: '#059669', bg: '#D1FAE5', label: 'Image' };
    case 'document':
      return { icon: 'document-text', color: '#D97706', bg: '#FEF3C7', label: 'Document' };
    case 'video':
      return { icon: 'videocam', color: '#7C3AED', bg: '#EDE9FE', label: 'Video' };
    case 'audio':
      return { icon: 'musical-notes', color: '#DB2777', bg: '#FCE7F3', label: 'Audio' };
    default:
      return { icon: 'document', color: '#4B5563', bg: '#F3F4F6', label: 'Other' };
  }
}
