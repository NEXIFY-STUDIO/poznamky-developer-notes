import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  NOTES_STORAGE_KEY,
  STORAGE_BUDGET_BYTES,
  createBudgetedStorage,
  getStorageStats,
  safeSetItem,
  type StorageStats,
} from "@/lib/storage";

export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
};

type NotesState = {
  notes: Note[];
  activeId: string | null;
  search: string;
  hydrated: boolean;
  lastStorageError: string | null;
  setHydrated: (v: boolean) => void;
  clearStorageError: () => void;
  setSearch: (q: string) => void;
  openNote: (id: string | null) => void;
  createNote: (seed?: Partial<Pick<Note, "title" | "body">>) => string;
  updateNote: (
    id: string,
    patch: Partial<Pick<Note, "title" | "body" | "pinned">>,
  ) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  /** Drop oldest unpinned notes until under budget; returns removed count */
  pruneToFit: () => number;
  getStats: () => StorageStats;
};

/** Fixed seeds so SSR + client match before localStorage rehydrate */
const T0 = 1_754_000_000_000;
const SEED: Note[] = [
  {
    id: "seed-repeat",
    title: "Developer Notes",
    body: `(function repeat() {
  eat();
  sleep();
  love_yourself();
  repeat();
})();

#Quote #Programming #Selfcare`,
    createdAt: T0 - 1000 * 60 * 60 * 24 * 2,
    updatedAt: T0 - 1000 * 60 * 30,
    pinned: true,
  },
  {
    id: "seed-compile",
    title: "Daily loop",
    body: `async function day() {
  await coffee();
  await ship();
  await rest();
  return smile();
}`,
    createdAt: T0 - 1000 * 60 * 60 * 24 * 5,
    updatedAt: T0 - 1000 * 60 * 60 * 20,
  },
  {
    id: "seed-debug",
    title: "While alive",
    body: `while (alive) {
  breathe();
  learn();
  be_kind();
  continue;
}`,
    createdAt: T0 - 1000 * 60 * 60 * 24 * 8,
    updatedAt: T0 - 1000 * 60 * 60 * 48,
  },
];

function uid() {
  return `n_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function previewOf(note: Note, max = 80) {
  const raw = (note.body || "").replace(/\s+/g, " ").trim();
  if (!raw) return "Žiadny ďalší text";
  return raw.length > max ? `${raw.slice(0, max)}…` : raw;
}

export function displayTitle(note: Note) {
  const t = note.title.trim();
  if (t) return t;
  const first = (note.body || "").split("\n").find((l) => l.trim());
  return first?.trim() || "Nová poznámka";
}

export function formatNoteDate(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString("sk-SK", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate()
  ) {
    return "Včera";
  }
  if (d.getFullYear() === now.getFullYear()) {
    return d.toLocaleDateString("sk-SK", { day: "numeric", month: "short" });
  }
  return d.toLocaleDateString("sk-SK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function persistNotes(notes: Note[]): boolean {
  const payload = JSON.stringify({
    state: { notes },
    version: 0,
  });
  const result = safeSetItem(NOTES_STORAGE_KEY, payload);
  return result.ok;
}

function pruneNotes(notes: Note[]): { notes: Note[]; removed: number } {
  let list = [...notes];
  let removed = 0;
  // Remove oldest unpinned first, then oldest pinned if still over
  const tryPersist = () => persistNotes(list);

  const dropFrom = (pinned: boolean) => {
    const candidates = list
      .filter((n) => !!n.pinned === pinned)
      .sort((a, b) => a.updatedAt - b.updatedAt);
    for (const c of candidates) {
      if (tryPersist()) return true;
      list = list.filter((n) => n.id !== c.id);
      removed++;
    }
    return tryPersist();
  };

  if (tryPersist()) return { notes: list, removed: 0 };
  if (!dropFrom(false)) dropFrom(true);
  return { notes: list, removed };
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: SEED,
      activeId: null,
      search: "",
      hydrated: false,
      lastStorageError: null,
      setHydrated: (v) => set({ hydrated: v }),
      clearStorageError: () => set({ lastStorageError: null }),
      setSearch: (q) => set({ search: q }),
      openNote: (id) => set({ activeId: id }),
      createNote: (seed) => {
        const id = uid();
        const now = Date.now();
        const note: Note = {
          id,
          title: seed?.title ?? "",
          body: seed?.body ?? "",
          createdAt: now,
          updatedAt: now,
        };
        const next = [note, ...get().notes];
        if (!persistNotes(next)) {
          const pruned = pruneNotes(next);
          set({
            notes: pruned.notes,
            activeId: pruned.notes.some((n) => n.id === id) ? id : null,
            lastStorageError:
              pruned.removed > 0
                ? `Úložisko plné (max 5 MB). Odstránených ${pruned.removed} starších poznámok.`
                : "Úložisko zariadenia je plné (limit 5 MB).",
          });
          return id;
        }
        set({ notes: next, activeId: id, lastStorageError: null });
        return id;
      },
      updateNote: (id, patch) => {
        const next = get().notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n,
        );
        if (!persistNotes(next)) {
          const pruned = pruneNotes(next);
          set({
            notes: pruned.notes,
            lastStorageError:
              pruned.removed > 0
                ? `Úložisko plné (max 5 MB). Odstránených ${pruned.removed} starších poznámok.`
                : "Úložisko zariadenia je plné (limit 5 MB). Skráť text poznámky.",
          });
          return;
        }
        set({ notes: next, lastStorageError: null });
      },
      deleteNote: (id) => {
        const { activeId, notes } = get();
        const next = notes.filter((n) => n.id !== id);
        persistNotes(next);
        set({
          notes: next,
          activeId: activeId === id ? null : activeId,
          lastStorageError: null,
        });
      },
      togglePin: (id) => {
        const next = get().notes.map((n) =>
          n.id === id
            ? { ...n, pinned: !n.pinned, updatedAt: Date.now() }
            : n,
        );
        if (!persistNotes(next)) {
          const pruned = pruneNotes(next);
          set({
            notes: pruned.notes,
            lastStorageError:
              "Úložisko plné (max 5 MB). Niektoré staršie poznámky boli odstránené.",
          });
          return;
        }
        set({ notes: next, lastStorageError: null });
      },
      pruneToFit: () => {
        const { notes } = get();
        const { notes: next, removed } = pruneNotes(notes);
        set({
          notes: next,
          lastStorageError:
            removed > 0
              ? `Uvoľnené miesto: odstránených ${removed} poznámok.`
              : null,
        });
        return removed;
      },
      getStats: () => getStorageStats(),
    }),
    {
      name: NOTES_STORAGE_KEY,
      storage: createJSONStorage(() => createBudgetedStorage()),
      partialize: (s) => ({ notes: s.notes }),
      onRehydrateStorage: () => (state, error) => {
        state?.setHydrated(true);
        if (error && typeof console !== "undefined") {
          console.warn("[notes] rehydrate error", error);
        }
      },
    },
  ),
);

export function selectFilteredNotes(notes: Note[], search: string) {
  const q = search.trim().toLowerCase();
  let list = [...notes];
  if (q) {
    list = list.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q),
    );
  }
  list.sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
  return list;
}

export { STORAGE_BUDGET_BYTES, getStorageStats };
