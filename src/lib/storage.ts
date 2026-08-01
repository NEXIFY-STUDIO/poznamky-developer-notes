/**
 * Device-local storage budget: 5 MB (UTF-16 estimate used by browsers for localStorage).
 * Notes stay on each device; no server sync.
 */
export const STORAGE_BUDGET_BYTES = 5 * 1024 * 1024; // 5 MB
export const NOTES_STORAGE_KEY = "developer-notes-v3";
export const STORAGE_META_KEY = "developer-notes-meta-v1";

/** Byte size estimate for localStorage (UTF-16: 2 bytes per code unit). */
export function byteLength(str: string): number {
  return str.length * 2;
}

export function measureLocalStorageBytes(): number {
  if (typeof localStorage === "undefined") return 0;
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) ?? "";
      total += byteLength(key) + byteLength(val);
    }
  } catch {
    return 0;
  }
  return total;
}

export function measureKeyBytes(key: string): number {
  if (typeof localStorage === "undefined") return 0;
  try {
    const val = localStorage.getItem(key) ?? "";
    return byteLength(key) + byteLength(val);
  } catch {
    return 0;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export type StorageStats = {
  used: number;
  budget: number;
  notesBytes: number;
  percent: number;
  remaining: number;
};

export function getStorageStats(): StorageStats {
  const used = measureLocalStorageBytes();
  const notesBytes = measureKeyBytes(NOTES_STORAGE_KEY);
  const budget = STORAGE_BUDGET_BYTES;
  return {
    used,
    budget,
    notesBytes,
    percent: Math.min(100, Math.round((used / budget) * 100)),
    remaining: Math.max(0, budget - used),
  };
}

export function safeSetItem(
  key: string,
  value: string,
): {
  ok: boolean;
  reason?: "quota" | "disabled" | "over_budget";
  bytes: number;
} {
  if (typeof localStorage === "undefined") {
    return { ok: false, reason: "disabled", bytes: 0 };
  }
  const nextBytes =
    measureLocalStorageBytes() -
    measureKeyBytes(key) +
    byteLength(key) +
    byteLength(value);

  if (nextBytes > STORAGE_BUDGET_BYTES) {
    return { ok: false, reason: "over_budget", bytes: nextBytes };
  }

  try {
    localStorage.setItem(key, value);
    return { ok: true, bytes: nextBytes };
  } catch (e) {
    const name = e instanceof DOMException ? e.name : "";
    if (
      name === "QuotaExceededError" ||
      name === "NS_ERROR_DOM_QUOTA_REACHED"
    ) {
      return { ok: false, reason: "quota", bytes: nextBytes };
    }
    return { ok: false, reason: "disabled", bytes: 0 };
  }
}

export function safeGetItem(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeRemoveItem(key: string) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function emitStorageFull(reason: string, bytes: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("notes-storage-full", {
      detail: { reason, bytes },
    }),
  );
}

/** Zustand persist storage adapter with 5 MB budget (never throws). */
export function createBudgetedStorage() {
  return {
    getItem: (name: string): string | null => safeGetItem(name),
    setItem: (name: string, value: string): void => {
      const result = safeSetItem(name, value);
      if (!result.ok) {
        emitStorageFull(result.reason ?? "quota", result.bytes);
        // Soft-fail: keep previous LS snapshot so app stays usable.
        // Store actions prune + retry via safeSetItem / persistNotes.
      }
    },
    removeItem: (name: string): void => safeRemoveItem(name),
  };
}
