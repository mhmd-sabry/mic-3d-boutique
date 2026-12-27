import { REELS as DEFAULT_REELS } from './reels.js';

const DB_NAME = 'mic_boutique_db';
const DB_VERSION = 1;
const STORE_REELS = 'reels';
const STORE_MEDIA = 'media';
const STORE_META = 'meta';
const STORE_ORDERS = 'orders';

const DEFAULT_SETTINGS = {
  storeNameAr: 'Mic',
  storeNameEn: 'Mic',
  creatorHandle: '@mic.store',
  creatorRoleAr: 'بوتيك Mic الرسمي',
  creatorRoleEn: 'Official Mic Boutique',
  ownerPasscode: '2026',
  currency: 'EGP',
  whatsappNumber: ''
};

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_REELS)) {
        db.createObjectStore(STORE_REELS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_ORDERS)) {
        db.createObjectStore(STORE_ORDERS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txRequest(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export class StoreRepository {
  constructor() {
    this.objectUrls = new Map();
    this._memoryOrders = [];
    this.dbPromise = openDB().catch(() => null);
  }

  _trackObjectUrl(mediaId, blob) {
    if (this.objectUrls.has(mediaId)) {
      return this.objectUrls.get(mediaId);
    }
    const url = URL.createObjectURL(blob);
    this.objectUrls.set(mediaId, url);
    return url;
  }

  async loadSettings() {
    const db = await this.dbPromise;
    if (!db) return { ...DEFAULT_SETTINGS };
    try {
      const tx = db.transaction(STORE_META, 'readonly');
      const rec = await txRequest(tx.objectStore(STORE_META).get('settings'));
      return { ...DEFAULT_SETTINGS, ...(rec?.value || {}) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  async saveSettings(partial) {
    const current = await this.loadSettings();
    const merged = { ...current, ...partial };
    const db = await this.dbPromise;
    if (db) {
      const tx = db.transaction(STORE_META, 'readwrite');
      await txRequest(tx.objectStore(STORE_META).put({ key: 'settings', value: merged }));
    }
    return merged;
  }

  async loadReels() {
    const db = await this.dbPromise;
    if (!db) return DEFAULT_REELS.map((r) => ({ ...r }));

    try {
      const metaTx = db.transaction(STORE_META, 'readonly');
      const seededRec = await txRequest(metaTx.objectStore(STORE_META).get('seeded'));

      if (!seededRec) {
        const writeTx = db.transaction([STORE_REELS, STORE_META], 'readwrite');
        const reelStore = writeTx.objectStore(STORE_REELS);
        DEFAULT_REELS.forEach((item, idx) => {
          reelStore.put({ ...item, sortOrder: idx });
        });
        writeTx.objectStore(STORE_META).put({ key: 'seeded', value: true });
        await new Promise((res, rej) => {
          writeTx.oncomplete = res;
          writeTx.onerror = () => rej(writeTx.error);
        });
      }

      const readTx = db.transaction([STORE_REELS, STORE_MEDIA], 'readonly');
      const allReels = await txRequest(readTx.objectStore(STORE_REELS).getAll());
      const allMedia = await txRequest(readTx.objectStore(STORE_MEDIA).getAll());
      const mediaMap = new Map(allMedia.map((m) => [m.id, m]));

      allReels.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

      const hydrated = allReels.map((reel, idx) => {
        const copy = {
          ...reel,
          wall: reel.wall || 'back',
          wallU: typeof reel.wallU === 'number' ? reel.wallU : 0.5,
          wallV: typeof reel.wallV === 'number' ? reel.wallV : 0.5,
          index: String(idx + 1).padStart(2, '0')
        };

        if (reel.mediaBlobId && mediaMap.has(reel.mediaBlobId)) {
          const mediaRec = mediaMap.get(reel.mediaBlobId);
          const url = this._trackObjectUrl(mediaRec.id, mediaRec.blob);
          if (mediaRec.kind === 'video') {
            copy.video = url;
            copy.image = reel.posterDataUrl || copy.image;
          } else {
            copy.image = url;
            copy.video = null;
          }
        }
        return copy;
      });

      return hydrated.length > 0 ? hydrated : DEFAULT_REELS.map((r) => ({ ...r }));
    } catch {
      return DEFAULT_REELS.map((r) => ({ ...r }));
    }
  }

  async savePost(reelRecord, mediaFile = null, posterDataUrl = null) {
    const db = await this.dbPromise;
    const record = { ...reelRecord };

    if (mediaFile) {
      const isVideo = mediaFile.type.startsWith('video/');
      const mediaId = `media-${record.id}-${Date.now()}`;
      record.mediaBlobId = mediaId;
      record.mediaKind = isVideo ? 'video' : 'image';
      if (posterDataUrl) {
        record.posterDataUrl = posterDataUrl;
        record.image = posterDataUrl;
      }

      if (db) {
        const mediaTx = db.transaction(STORE_MEDIA, 'readwrite');
        await txRequest(
          mediaTx.objectStore(STORE_MEDIA).put({
            id: mediaId,
            kind: record.mediaKind,
            mime: mediaFile.type,
            blob: mediaFile
          })
        );
      }

      const liveUrl = this._trackObjectUrl(mediaId, mediaFile);
      if (isVideo) {
        record.video = liveUrl;
      } else {
        record.image = liveUrl;
        record.video = null;
      }
    }

    if (db) {
      const tx = db.transaction(STORE_REELS, 'readwrite');
      await txRequest(tx.objectStore(STORE_REELS).put(record));
    }

    return this.loadReels();
  }

  async deletePost(reelId) {
    const db = await this.dbPromise;
    if (db) {
      const readTx = db.transaction(STORE_REELS, 'readonly');
      const existing = await txRequest(readTx.objectStore(STORE_REELS).get(reelId));
      const tx = db.transaction([STORE_REELS, STORE_MEDIA], 'readwrite');
      tx.objectStore(STORE_REELS).delete(reelId);
      if (existing?.mediaBlobId) {
        tx.objectStore(STORE_MEDIA).delete(existing.mediaBlobId);
      }
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
    }
    return this.loadReels();
  }

  async resetToDefaults() {
    const db = await this.dbPromise;
    if (db) {
      const tx = db.transaction([STORE_REELS, STORE_MEDIA, STORE_META], 'readwrite');
      tx.objectStore(STORE_REELS).clear();
      tx.objectStore(STORE_MEDIA).clear();
      tx.objectStore(STORE_META).delete('seeded');
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
    }
    return this.loadReels();
  }

  async loadOrders() {
    const db = await this.dbPromise;
    if (!db) {
      return [...this._memoryOrders].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    try {
      const tx = db.transaction(STORE_ORDERS, 'readonly');
      const orders = await txRequest(tx.objectStore(STORE_ORDERS).getAll());
      return orders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch {
      return [...this._memoryOrders].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  }

  async createOrder(order) {
    const saved = {
      ...order,
      id: order.id || `MC-${String(Date.now()).slice(-6)}`,
      createdAt: Date.now(),
      status: order.status || 'new'
    };
    this._memoryOrders.unshift(saved);
    const db = await this.dbPromise;
    if (db) {
      const tx = db.transaction(STORE_ORDERS, 'readwrite');
      await txRequest(tx.objectStore(STORE_ORDERS).put(saved));
    }
    return saved;
  }

  async updateOrderStatus(orderId, status) {
    const mem = this._memoryOrders.find((o) => o.id === orderId);
    if (mem) mem.status = status;
    const db = await this.dbPromise;
    if (db) {
      const readTx = db.transaction(STORE_ORDERS, 'readonly');
      const existing = await txRequest(readTx.objectStore(STORE_ORDERS).get(orderId));
      if (existing) {
        const writeTx = db.transaction(STORE_ORDERS, 'readwrite');
        await txRequest(writeTx.objectStore(STORE_ORDERS).put({ ...existing, status }));
      }
    }
    return this.loadOrders();
  }

  async deleteOrder(orderId) {
    this._memoryOrders = this._memoryOrders.filter((o) => o.id !== orderId);
    const db = await this.dbPromise;
    if (db) {
      const tx = db.transaction(STORE_ORDERS, 'readwrite');
      await txRequest(tx.objectStore(STORE_ORDERS).delete(orderId));
    }
    return this.loadOrders();
  }
}
