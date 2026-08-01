import { useEffect, useState } from "react";
import { HardDrive } from "lucide-react";
import {
  formatBytes,
  getStorageStats,
  STORAGE_BUDGET_BYTES,
  type StorageStats,
} from "@/lib/storage";
import { useNotesStore } from "@/lib/notes-store";

export function StorageMeter({ compact = false }: { compact?: boolean }) {
  const notes = useNotesStore((s) => s.notes);
  const [stats, setStats] = useState<StorageStats>(() => ({
    used: 0,
    budget: STORAGE_BUDGET_BYTES,
    notesBytes: 0,
    percent: 0,
    remaining: STORAGE_BUDGET_BYTES,
  }));

  useEffect(() => {
    setStats(getStorageStats());
  }, [notes]);

  const warn = stats.percent >= 80;
  const danger = stats.percent >= 95;

  if (compact) {
    return (
      <div
        className="flex items-center gap-2 text-[0.75rem] text-muted"
        title={`Lokálne úložisko: ${formatBytes(stats.used)} / 5 MB`}
      >
        <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>
          {formatBytes(stats.used)} / 5 MB
        </span>
        <span
          className={[
            "h-1.5 w-16 overflow-hidden rounded-full bg-elevated",
          ].join(" ")}
          aria-hidden
        >
          <span
            className={[
              "block h-full rounded-full transition-all",
              danger
                ? "bg-danger"
                : warn
                  ? "bg-accent"
                  : "bg-hashtag",
            ].join(" ")}
            style={{ width: `${Math.max(2, stats.percent)}%` }}
          />
        </span>
      </div>
    );
  }

  return (
    <div className="mx-3 mb-4 rounded-[0.875rem] bg-surface px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[0.8125rem] font-medium text-fg">
          <HardDrive className="h-4 w-4 text-muted" aria-hidden />
          Lokálne úložisko zariadenia
        </div>
        <span
          className={[
            "text-[0.75rem] tabular-nums",
            danger ? "text-danger" : warn ? "text-accent" : "text-muted",
          ].join(" ")}
        >
          {formatBytes(stats.used)} / 5 MB
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-elevated">
        <div
          className={[
            "h-full rounded-full transition-all duration-300",
            danger ? "bg-danger" : warn ? "bg-accent" : "bg-hashtag",
          ].join(" ")}
          style={{ width: `${Math.max(2, Math.min(100, stats.percent))}%` }}
        />
      </div>
      <p className="mt-2 m-0 text-[0.75rem] leading-relaxed text-muted">
        Poznámky sa ukladajú do localStorage tohto zariadenia (až 5 MB). Bez
        cloudu — fungujú offline aj po inštalácii PWA na plochu.
      </p>
    </div>
  );
}
