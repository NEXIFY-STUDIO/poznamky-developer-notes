import type { ReactNode } from "react";
import { Folder, Pin, Search, SquarePen } from "lucide-react";
import { ClientDate } from "@/components/client-date";
import { InstallHeaderButton } from "@/components/install-prompt";
import { StorageMeter } from "@/components/storage-meter";
import {
  displayTitle,
  previewOf,
  selectFilteredNotes,
  useNotesStore,
  type Note,
} from "@/lib/notes-store";

export function NotesList() {
  const notes = useNotesStore((s) => s.notes);
  const search = useNotesStore((s) => s.search);
  const setSearch = useNotesStore((s) => s.setSearch);
  const openNote = useNotesStore((s) => s.openNote);
  const createNote = useNotesStore((s) => s.createNote);

  const filtered = selectFilteredNotes(notes, search);
  const pinned = filtered.filter((n) => n.pinned);
  const rest = filtered.filter((n) => !n.pinned);

  return (
    <div
      className="flex min-h-dvh flex-col bg-bg"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <header className="sticky top-0 z-20 border-b border-separator/60 bg-bg/90 px-4 pb-3 pt-3 backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent text-accent-fg">
              <Folder className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="text-[1.0625rem] font-semibold tracking-tight text-fg">
              Poznámky
            </span>
          </div>
          <div className="flex items-center">
            <InstallHeaderButton />
            <button
              type="button"
              onClick={() => createNote()}
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-full text-accent transition-opacity active:opacity-70"
              aria-label="Nová poznámka"
            >
              <SquarePen className="h-[1.35rem] w-[1.35rem]" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hľadať"
            className="h-10 w-full rounded-[0.625rem] border-0 bg-surface-2 pl-9 pr-3 text-[1rem] text-fg placeholder:text-muted"
            enterKeyHint="search"
          />
        </label>
      </header>

      <div className="flex-1 overflow-y-auto px-0 pb-28">
        <div className="px-4 pt-4">
          <h1 className="m-0 text-[2rem] font-bold tracking-tight text-fg">
            Všetky poznámky
          </h1>
          <p className="mt-1 m-0 text-[0.8125rem] text-muted">
            {filtered.length}{" "}
            {filtered.length === 1
              ? "poznámka"
              : filtered.length >= 2 && filtered.length <= 4
                ? "poznámky"
                : "poznámok"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState onCreate={() => createNote()} hasSearch={!!search.trim()} />
        ) : (
          <div className="mt-4 animate-fade-up">
            {pinned.length > 0 && (
              <Section label="Pripnuté">
                {pinned.map((n, i) => (
                  <NoteRow
                    key={n.id}
                    note={n}
                    isLast={i === pinned.length - 1}
                    onOpen={() => openNote(n.id)}
                  />
                ))}
              </Section>
            )}
            {rest.length > 0 && (
              <Section label={pinned.length > 0 ? "Poznámky" : undefined}>
                {rest.map((n, i) => (
                  <NoteRow
                    key={n.id}
                    note={n}
                    isLast={i === rest.length - 1}
                    onOpen={() => openNote(n.id)}
                  />
                ))}
              </Section>
            )}
          </div>
        )}

        <div className="mt-2">
          <StorageMeter />
        </div>
      </div>

      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end px-5"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => createNote()}
          className="pointer-events-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-fg shadow-[0_8px_28px_rgba(255,214,10,0.35)] transition-transform active:scale-95"
          aria-label="Napísať poznámku"
        >
          <SquarePen className="h-6 w-6" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-5">
      {label && (
        <h2 className="mb-1.5 px-5 text-[0.8125rem] font-semibold text-muted">
          {label}
        </h2>
      )}
      <div className="mx-3 overflow-hidden rounded-[0.875rem] bg-surface">
        {children}
      </div>
    </section>
  );
}

function NoteRow({
  note,
  isLast,
  onOpen,
}: {
  note: Note;
  isLast: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={[
        "flex w-full flex-col items-stretch gap-0.5 px-4 py-3 text-left transition-colors active:bg-elevated/60",
        !isLast ? "border-b border-separator/80" : "",
      ].join(" ")}
    >
      <div className="flex items-center gap-1.5">
        {note.pinned && (
          <Pin
            className="h-3 w-3 shrink-0 text-muted"
            fill="currentColor"
            aria-hidden
          />
        )}
        <span className="truncate text-[1.0625rem] font-semibold text-fg">
          {displayTitle(note)}
        </span>
      </div>
      <div className="flex min-w-0 items-baseline gap-2 text-[0.9375rem]">
        <ClientDate ts={note.updatedAt} className="shrink-0 text-muted" />
        <span className="truncate text-subtle">{previewOf(note)}</span>
      </div>
    </button>
  );
}

function EmptyState({
  onCreate,
  hasSearch,
}: {
  onCreate: () => void;
  hasSearch: boolean;
}) {
  return (
    <div className="flex flex-col items-center px-8 pt-24 text-center">
      <p className="m-0 text-[1.125rem] font-semibold text-fg">
        {hasSearch ? "Žiadne výsledky" : "Žiadne poznámky"}
      </p>
      <p className="mt-2 m-0 max-w-xs text-[0.9375rem] text-muted">
        {hasSearch
          ? "Skús iný výraz alebo vytvor novú poznámku."
          : "Ťukni na ceruzku a napíš si prvú developer note."}
      </p>
      {!hasSearch && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-[0.9375rem] font-semibold text-accent-fg active:opacity-90"
        >
          Nová poznámka
        </button>
      )}
    </div>
  );
}
