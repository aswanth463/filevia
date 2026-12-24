"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UPLOADS_DIR = void 0;
exports.categorizeMime = categorizeMime;
exports.readItems = readItems;
exports.writeItems = writeItems;
exports.createFolder = createFolder;
exports.addUploadedFile = addUploadedFile;
exports.addNamedDocument = addNamedDocument;
exports.computeStats = computeStats;
exports.readSearchHistory = readSearchHistory;
exports.addSearchHistory = addSearchHistory;
exports.removeSearchHistory = removeSearchHistory;
exports.searchDocumentsInDb = searchDocumentsInDb;
exports.readComparisons = readComparisons;
exports.addComparison = addComparison;
exports.deleteComparisonById = deleteComparisonById;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const DATA_DIR = path_1.default.resolve(__dirname, '..', 'data');
const DATA_FILE = path_1.default.join(DATA_DIR, 'files.json');
const HISTORY_FILE = path_1.default.join(DATA_DIR, 'search-history.json');
const COMPARISONS_FILE = path_1.default.join(DATA_DIR, 'comparisons.json');
exports.UPLOADS_DIR = path_1.default.resolve(__dirname, '..', 'uploads');
function ensureDirs() {
    if (!fs_1.default.existsSync(DATA_DIR)) {
        fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs_1.default.existsSync(exports.UPLOADS_DIR)) {
        fs_1.default.mkdirSync(exports.UPLOADS_DIR, { recursive: true });
    }
}
function categorizeMime(mimeType, filename) {
    const lower = mimeType.toLowerCase();
    const ext = path_1.default.extname(filename).toLowerCase();
    if (lower.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(ext)) {
        return 'image';
    }
    if (lower.startsWith('video/') || ['.mp4', '.mov', '.avi', '.mkv', '.webm'].includes(ext)) {
        return 'video';
    }
    if (lower.startsWith('audio/') || ['.mp3', '.wav', '.aac', '.m4a', '.flac'].includes(ext)) {
        return 'audio';
    }
    if (lower.includes('pdf') ||
        lower.includes('document') ||
        lower.includes('text') ||
        lower.includes('spreadsheet') ||
        lower.includes('presentation') ||
        ['.pdf', '.doc', '.docx', '.txt', '.md', '.csv', '.xlsx', '.pptx'].includes(ext)) {
        return 'document';
    }
    return 'other';
}
function createSeedData() {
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
function readItems() {
    ensureDirs();
    if (!fs_1.default.existsSync(DATA_FILE)) {
        const seed = createSeedData();
        fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
        return seed;
    }
    const raw = fs_1.default.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
}
function writeItems(items) {
    ensureDirs();
    fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}
function createFolder(name, parentId) {
    const items = readItems();
    const now = new Date().toISOString();
    const folder = {
        id: crypto_1.default.randomUUID(),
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
function addUploadedFile(params) {
    const items = readItems();
    const now = new Date().toISOString();
    const item = {
        id: crypto_1.default.randomUUID(),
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
function addNamedDocument(params) {
    const items = readItems();
    const now = new Date().toISOString();
    const cleanName = params.name.trim();
    const item = {
        id: crypto_1.default.randomUUID(),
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
function computeStats(maxStorageBytes) {
    const items = readItems();
    const byCategory = {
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
        }
        else {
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
function readSearchHistory() {
    ensureDirs();
    if (!fs_1.default.existsSync(HISTORY_FILE)) {
        const initial = ['Welcome', 'Roadmap', 'Brand-Banner'];
        fs_1.default.writeFileSync(HISTORY_FILE, JSON.stringify(initial, null, 2), 'utf-8');
        return initial;
    }
    const raw = fs_1.default.readFileSync(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw);
}
function addSearchHistory(query) {
    const trimmed = query.trim();
    if (!trimmed)
        return readSearchHistory();
    const current = readSearchHistory().filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
    const updated = [trimmed, ...current].slice(0, 10);
    fs_1.default.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
}
function removeSearchHistory(query) {
    ensureDirs();
    if (!query) {
        fs_1.default.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), 'utf-8');
        return [];
    }
    const updated = readSearchHistory().filter((item) => item.toLowerCase() !== query.trim().toLowerCase());
    fs_1.default.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
}
function searchDocumentsInDb(query) {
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
        if (aStarts !== bStarts)
            return aStarts - bStarts;
        return b.updatedAt.localeCompare(a.updatedAt);
    });
    const suggestions = Array.from(new Set(allItems
        .filter((item) => item.name.toLowerCase().includes(q))
        .map((item) => item.name))).slice(0, 6);
    return { items: matches, suggestions };
}
function readComparisons() {
    ensureDirs();
    if (!fs_1.default.existsSync(COMPARISONS_FILE)) {
        fs_1.default.writeFileSync(COMPARISONS_FILE, JSON.stringify([], null, 2), 'utf-8');
        return [];
    }
    const raw = fs_1.default.readFileSync(COMPARISONS_FILE, 'utf-8');
    return JSON.parse(raw);
}
function addComparison(params) {
    const current = readComparisons();
    const entry = {
        id: crypto_1.default.randomUUID(),
        docASlug: params.docASlug,
        docAName: params.docAName,
        docBSlug: params.docBSlug,
        docBName: params.docBName,
        createdAt: new Date().toISOString(),
    };
    const updated = [entry, ...current].slice(0, 20);
    fs_1.default.writeFileSync(COMPARISONS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return entry;
}
function deleteComparisonById(id) {
    const updated = readComparisons().filter((item) => item.id !== id);
    fs_1.default.writeFileSync(COMPARISONS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
}
