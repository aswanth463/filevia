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
exports.computeStats = computeStats;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const DATA_DIR = path_1.default.resolve(__dirname, '..', 'data');
const DATA_FILE = path_1.default.join(DATA_DIR, 'files.json');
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
