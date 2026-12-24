import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  UPLOADS_DIR,
  addComparison,
  addNamedDocument,
  addSearchHistory,
  addUploadedFile,
  computeStats,
  createFolder,
  deleteComparisonById,
  readComparisons,
  readItems,
  readSearchHistory,
  removeSearchHistory,
  searchDocumentsInDb,
  writeItems,
} from './store';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const MAX_STORAGE_BYTES = Number(process.env.MAX_STORAGE_BYTES || 5 * 1024 * 1024 * 1024);

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'filevia-backend',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/stats', (_req: Request, res: Response) => {
  res.json(computeStats(MAX_STORAGE_BYTES));
});

app.get('/api/search', (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const result = searchDocumentsInDb(q);
  res.json(result);
});

app.get('/api/search/history', (_req: Request, res: Response) => {
  const history = readSearchHistory();
  const { suggestions } = searchDocumentsInDb('');
  res.json({ history, suggestions });
});

app.post('/api/search/history', (req: Request, res: Response) => {
  const { query } = req.body as { query?: string };
  if (!query || typeof query !== 'string' || !query.trim()) {
    res.status(400).json({ error: 'Search query is required' });
    return;
  }
  const history = addSearchHistory(query);
  res.status(201).json({ history });
});

app.delete('/api/search/history', (req: Request, res: Response) => {
  const query = typeof req.query.q === 'string' ? req.query.q : undefined;
  const history = removeSearchHistory(query);
  res.json({ history });
});

app.get('/api/comparisons', (_req: Request, res: Response) => {
  res.json({ items: readComparisons() });
});

app.post('/api/comparisons', (req: Request, res: Response) => {
  const { docASlug, docAName, docBSlug, docBName } = req.body as {
    docASlug?: string;
    docAName?: string;
    docBSlug?: string;
    docBName?: string;
  };
  if (!docASlug || !docAName || !docBSlug || !docBName) {
    res.status(400).json({ error: 'Both documents are required for comparison' });
    return;
  }
  const item = addComparison({ docASlug, docAName, docBSlug, docBName });
  res.status(201).json({ item });
});

app.delete('/api/comparisons/:id', (req: Request, res: Response) => {
  const items = deleteComparisonById(String(req.params.id));
  res.json({ items });
});

app.get('/api/files', (req: Request, res: Response) => {
  const { folderId, search, starred, category, type } = req.query;
  let items = readItems();

  if (starred === 'true') {
    items = items.filter((item) => item.starred);
  } else if (typeof folderId === 'string') {
    const targetParent = folderId === '' || folderId === 'root' ? null : folderId;
    items = items.filter((item) => item.parentId === targetParent);
  } else if (!search && !category && !type) {
    items = items.filter((item) => item.parentId === null);
  }

  if (type === 'file' || type === 'folder') {
    items = items.filter((item) => item.type === type);
  }

  if (typeof category === 'string' && category !== 'all') {
    items = items.filter((item) => item.category === category);
  }

  if (typeof search === 'string' && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    items = items.filter((item) => item.name.toLowerCase().includes(q));
  }

  // Folders first, then most recently updated
  items.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  res.json({ items });
});

app.get('/api/files/:id', (req: Request, res: Response) => {
  const items = readItems();
  const item = items.find((i) => i.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'File not found' });
    return;
  }
  res.json({ item });
});

app.get('/api/files/:id/download', (req: Request, res: Response) => {
  const items = readItems();
  const item = items.find((i) => i.id === req.params.id);
  if (!item || item.type === 'folder') {
    res.status(404).json({ error: 'Downloadable file not found' });
    return;
  }

  if (item.storageName) {
    const filePath = path.join(UPLOADS_DIR, item.storageName);
    if (fs.existsSync(filePath)) {
      res.download(filePath, item.name);
      return;
    }
  }

  // Fallback for seeded sample files without physical disk payload
  res.setHeader('Content-Disposition', `attachment; filename="${item.name}"`);
  res.setHeader('Content-Type', item.mimeType || 'text/plain');
  res.send(`Sample Filevia placeholder content for ${item.name}`);
});

app.post('/api/folders', (req: Request, res: Response) => {
  const { name, parentId } = req.body as { name?: string; parentId?: string | null };
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Folder name is required' });
    return;
  }
  const folder = createFolder(name, parentId ?? null);
  res.status(201).json({ item: folder });
});

app.post('/api/files/named', (req: Request, res: Response) => {
  const { name, parentId } = req.body as { name?: string; parentId?: string | null };
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Document name is required' });
    return;
  }
  const item = addNamedDocument({ name, parentId: parentId ?? null });
  res.status(201).json({ item });
});

app.post('/api/files/upload', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  const parentId = typeof req.body?.parentId === 'string' && req.body.parentId !== 'root'
    ? req.body.parentId
    : null;

  const item = addUploadedFile({
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    storageName: req.file.filename,
    parentId,
  });

  res.status(201).json({ item });
});

app.patch('/api/files/:id', (req: Request, res: Response) => {
  const { name, starred } = req.body as { name?: string; starred?: boolean };
  const items = readItems();
  const index = items.findIndex((i) => i.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  const current = items[index];
  const updated = {
    ...current,
    ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}),
    ...(typeof starred === 'boolean' ? { starred } : {}),
    updatedAt: new Date().toISOString(),
  };

  items[index] = updated;
  writeItems(items);
  res.json({ item: updated });
});

app.delete('/api/files/:id', (req: Request, res: Response) => {
  const items = readItems();
  const target = items.find((i) => i.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  const toDeleteIds = new Set<string>([target.id]);
  if (target.type === 'folder') {
    let added = true;
    while (added) {
      added = false;
      for (const item of items) {
        if (item.parentId && toDeleteIds.has(item.parentId) && !toDeleteIds.has(item.id)) {
          toDeleteIds.add(item.id);
          added = true;
        }
      }
    }
  }

  for (const item of items) {
    if (toDeleteIds.has(item.id) && item.storageName) {
      const filePath = path.join(UPLOADS_DIR, item.storageName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  const remaining = items.filter((i) => !toDeleteIds.has(i.id));
  writeItems(remaining);
  res.json({ deletedIds: Array.from(toDeleteIds) });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Filevia backend listening on http://localhost:${PORT}`);
});
