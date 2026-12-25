import type { GameState, GameSettings } from './SimulationEngine';

const DB_NAME = 'sppg_simulator_db';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const STORE_META = 'meta';
const LS_PREFIX = 'sppg_mbg_slot_';
const LS_SETTINGS = 'sppg_mbg_settings';

export interface SaveSlotSummary {
  slotId: number; // 1, 2, or 3
  exists: boolean;
  day: number;
  tier: number;
  targetPortions: number;
  money: number;
  safetyScore: number;
  updatedAt: number;
}

class SaveManager {
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  private openDB(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_SAVES)) db.createObjectStore(STORE_SAVES);
          if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  async saveSlot(slotId: number, state: GameState): Promise<void> {
    const payload = { ...state, savedAt: Date.now() };
    // Synchronous mirror to localStorage ensures Android backgrounding never drops state
    try {
      localStorage.setItem(`${LS_PREFIX}${slotId}`, JSON.stringify(payload));
      localStorage.setItem('sppg_mbg_last_slot', String(slotId));
    } catch { /* ignore quota */ }

    const db = await this.openDB();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).put(payload, `slot_${slotId}`);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async loadSlot(slotId: number): Promise<GameState | null> {
    const db = await this.openDB();
    if (db) {
      const fromDb = await new Promise<GameState | null>((resolve) => {
        try {
          const tx = db.transaction(STORE_SAVES, 'readonly');
          const req = tx.objectStore(STORE_SAVES).get(`slot_${slotId}`);
          req.onsuccess = () => resolve((req.result as GameState) || null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      if (fromDb) return fromDb;
    }

    try {
      const raw = localStorage.getItem(`${LS_PREFIX}${slotId}`);
      return raw ? (JSON.parse(raw) as GameState) : null;
    } catch {
      return null;
    }
  }

  async deleteSlot(slotId: number): Promise<void> {
    try {
      localStorage.removeItem(`${LS_PREFIX}${slotId}`);
    } catch { /* ignore */ }
    const db = await this.openDB();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).delete(`slot_${slotId}`);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async listSlots(): Promise<SaveSlotSummary[]> {
    const result: SaveSlotSummary[] = [];
    for (const slotId of [1, 2, 3]) {
      const data = await this.loadSlot(slotId);
      if (data) {
        result.push({
          slotId,
          exists: true,
          day: data.day,
          tier: data.tier,
          targetPortions: data.targetPortions,
          money: data.money,
          safetyScore: Math.round(data.safetyScore),
          updatedAt: data.savedAt || Date.now(),
        });
      } else {
        result.push({
          slotId,
          exists: false,
          day: 0,
          tier: 1,
          targetPortions: 300,
          money: 0,
          safetyScore: 100,
          updatedAt: 0,
        });
      }
    }
    return result;
  }

  getLastSlotId(): number {
    try {
      const v = Number(localStorage.getItem('sppg_mbg_last_slot') || '1');
      return v >= 1 && v <= 3 ? v : 1;
    } catch {
      return 1;
    }
  }

  saveSettings(settings: GameSettings) {
    try {
      localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
    } catch { /* ignore */ }
  }

  loadSettings(): GameSettings {
    const defaults: GameSettings = {
      graphics: 'sedang',
      targetFps: 30,
      audioEnabled: true,
      hapticsEnabled: true,
    };
    try {
      const raw = localStorage.getItem(LS_SETTINGS);
      return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
    } catch {
      return defaults;
    }
  }
}

export const saveManager = new SaveManager();
