"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const store_1 = require("./store");
const app = (0, express_1.default)();
const PORT = Number(process.env.PORT || 4000);
const MAX_STORAGE_BYTES = Number(process.env.MAX_STORAGE_BYTES || 5 * 1024 * 1024 * 1024);
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        if (!fs_1.default.existsSync(store_1.UPLOADS_DIR)) {
            fs_1.default.mkdirSync(store_1.UPLOADS_DIR, { recursive: true });
        }
        cb(null, store_1.UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}-${safeName}`);
    },
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 },
});
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'filevia-backend',
        timestamp: new Date().toISOString(),
    });
});
app.get('/api/stats', (_req, res) => {
    res.json((0, store_1.computeStats)(MAX_STORAGE_BYTES));
});
app.get('/api/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const result = (0, store_1.searchDocumentsInDb)(q);
    res.json(result);
});
app.get('/api/search/history', (_req, res) => {
    const history = (0, store_1.readSearchHistory)();
    const { suggestions } = (0, store_1.searchDocumentsInDb)('');
    res.json({ history, suggestions });
});
app.post('/api/search/history', (req, res) => {
    const { query } = req.body;
    if (!query || typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Search query is required' });
        return;
    }
    const history = (0, store_1.addSearchHistory)(query);
    res.status(201).json({ history });
});
app.delete('/api/search/history', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const history = (0, store_1.removeSearchHistory)(query);
    res.json({ history });
});
app.get('/api/comparisons', (_req, res) => {
    res.json({ items: (0, store_1.readComparisons)() });
});
app.post('/api/comparisons', (req, res) => {
    const { docASlug, docAName, docBSlug, docBName } = req.body;
    if (!docASlug || !docAName || !docBSlug || !docBName) {
        res.status(400).json({ error: 'Both documents are required for comparison' });
        return;
    }
    const item = (0, store_1.addComparison)({ docASlug, docAName, docBSlug, docBName });
    res.status(201).json({ item });
});
app.delete('/api/comparisons/:id', (req, res) => {
    const items = (0, store_1.deleteComparisonById)(String(req.params.id));
    res.json({ items });
});
app.get('/api/files', (req, res) => {
    const { folderId, search, starred, category, type } = req.query;
    let items = (0, store_1.readItems)();
    if (starred === 'true') {
        items = items.filter((item) => item.starred);
    }
    else if (typeof folderId === 'string') {
        const targetParent = folderId === '' || folderId === 'root' ? null : folderId;
        items = items.filter((item) => item.parentId === targetParent);
    }
    else if (!search && !category && !type) {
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
        if (a.type !== b.type)
            return a.type === 'folder' ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
    });
    res.json({ items });
});
app.get('/api/files/:id', (req, res) => {
    const items = (0, store_1.readItems)();
    const item = items.find((i) => i.id === req.params.id);
    if (!item) {
        res.status(404).json({ error: 'File not found' });
        return;
    }
    res.json({ item });
});
app.get('/api/files/:id/download', (req, res) => {
    const items = (0, store_1.readItems)();
    const item = items.find((i) => i.id === req.params.id);
    if (!item || item.type === 'folder') {
        res.status(404).json({ error: 'Downloadable file not found' });
        return;
    }
    if (item.storageName) {
        const filePath = path_1.default.join(store_1.UPLOADS_DIR, item.storageName);
        if (fs_1.default.existsSync(filePath)) {
            res.download(filePath, item.name);
            return;
        }
    }
    // Fallback for seeded sample files without physical disk payload
    res.setHeader('Content-Disposition', `attachment; filename="${item.name}"`);
    res.setHeader('Content-Type', item.mimeType || 'text/plain');
    res.send(`Sample Filevia placeholder content for ${item.name}`);
});
app.post('/api/folders', (req, res) => {
    const { name, parentId } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Folder name is required' });
        return;
    }
    const folder = (0, store_1.createFolder)(name, parentId ?? null);
    res.status(201).json({ item: folder });
});
app.post('/api/files/named', (req, res) => {
    const { name, parentId } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Document name is required' });
        return;
    }
    const item = (0, store_1.addNamedDocument)({ name, parentId: parentId ?? null });
    res.status(201).json({ item });
});
app.post('/api/files/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
    }
    const parentId = typeof req.body?.parentId === 'string' && req.body.parentId !== 'root'
        ? req.body.parentId
        : null;
    const item = (0, store_1.addUploadedFile)({
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        storageName: req.file.filename,
        parentId,
    });
    res.status(201).json({ item });
});
app.patch('/api/files/:id', (req, res) => {
    const { name, starred } = req.body;
    const items = (0, store_1.readItems)();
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
    (0, store_1.writeItems)(items);
    res.json({ item: updated });
});
app.delete('/api/files/:id', (req, res) => {
    const items = (0, store_1.readItems)();
    const target = items.find((i) => i.id === req.params.id);
    if (!target) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    const toDeleteIds = new Set([target.id]);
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
            const filePath = path_1.default.join(store_1.UPLOADS_DIR, item.storageName);
            if (fs_1.default.existsSync(filePath)) {
                fs_1.default.unlinkSync(filePath);
            }
        }
    }
    const remaining = items.filter((i) => !toDeleteIds.has(i.id));
    (0, store_1.writeItems)(remaining);
    res.json({ deletedIds: Array.from(toDeleteIds) });
});
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Filevia backend listening on http://localhost:${PORT}`);
});
