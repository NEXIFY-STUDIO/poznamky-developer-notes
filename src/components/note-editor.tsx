import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Ellipsis,
  Pin,
  Share,
  Trash2,
} from "lucide-react";
import { ClientDate, ClientDateTime } from "@/components/client-date";
import { displayTitle, useNotesStore } from "@/lib/notes-store";
import { toast } from "sonner";

export function NoteEditor({ noteId }: { noteId: string }) {
  const note = useNotesStore((s) => s.notes.find((n) => n.id === noteId));
  const updateNote = useNotesStore((s) => s.updateNote);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const togglePin = useNotesStore((s) => s.togglePin);
  const openNote = useNotesStore((s) => s.openNote);

  const [menuOpen, setMenuOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setSavedFlash(false);
  }, [noteId]);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [note?.title]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 280)}px`;
  }, [note?.body]);

  useEffect(() => {
    if (!note) return;
    if (!note.title && !note.body) {
      const t = window.setTimeout(() => titleRef.current?.focus(), 80);
      return () => window.clearTimeout(t);
    }
  }, [note?.id]);

  if (!note) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6">
        <p className="text-muted">Poznámka neexistuje.</p>
        <button
          type="button"
          className="mt-4 text-accent"
          onClick={() => openNote(null)}
        >
          Späť na zoznam
        </button>
      </div>
    );
  }

  const scheduleSavedFlash = () => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      setSavedFlash(true);
      window.setTimeout(() => setSavedFlash(false), 1000);
    }, 450);
  };

  const onShare = async () => {
    const text = [displayTitle(note), "", note.body].filter(Boolean).join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: displayTitle(note), text });
      } else {
        await navigator.clipboard.writeText(text);
        toast.success("Skopírované do schránky");
      }
    } catch {
      /* cancelled */
    }
  };

  const onDelete = () => {
    deleteNote(note.id);
    toast.success("Poznámka zmazaná");
    openNote(null);
  };

  return (
    <div
      className="flex min-h-dvh flex-col bg-bg animate-slide-in"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-separator/50 bg-bg/90 px-2 py-1.5 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => openNote(null)}
          className="inline-flex h-11 items-center gap-0.5 rounded-lg px-1.5 text-accent transition-opacity active:opacity-70"
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={2} />
          <span className="text-[1.0625rem]">Poznámky</span>
        </button>

        <div className="flex items-center gap-0.5">
          {savedFlash && (
            <span className="mr-1 inline-flex items-center gap-1 text-[0.75rem] text-muted">
              <Check className="h-3.5 w-3.5" />
              Uložené
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              togglePin(note.id);
              setSavedFlash(true);
              window.setTimeout(() => setSavedFlash(false), 900);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-accent active:opacity-70"
            aria-label={note.pinned ? "Odopnúť" : "Pripnúť"}
          >
            <Pin
              className="h-5 w-5"
              strokeWidth={1.75}
              fill={note.pinned ? "currentColor" : "none"}
            />
          </button>
          <button
            type="button"
            onClick={() => void onShare()}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-accent active:opacity-70"
            aria-label="Zdieľať"
          >
            <Share className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-accent active:opacity-70"
              aria-label="Viac"
              aria-expanded={menuOpen}
            >
              <Ellipsis className="h-5 w-5" strokeWidth={1.75} />
            </button>
            {menuOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-30 cursor-default"
                  aria-label="Zavrieť menu"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-11 z-40 min-w-[11rem] overflow-hidden rounded-xl bg-surface-2 py-1 shadow-[0_12px_40px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-[1rem] text-danger active:bg-elevated"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete();
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Zmazať
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 px-5 pb-10 pt-4">
        <p className="m-0 mb-3 text-center text-[0.8125rem] text-muted">
          <ClientDateTime ts={note.updatedAt} />
        </p>

        <textarea
          ref={titleRef}
          className="note-editor-title mb-1 w-full resize-none overflow-hidden border-0 bg-transparent text-[1.75rem] font-bold leading-tight tracking-tight text-fg placeholder:text-subtle"
          placeholder="Nadpis"
          rows={1}
          value={note.title}
          onChange={(e) => {
            updateNote(note.id, { title: e.target.value });
            scheduleSavedFlash();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              bodyRef.current?.focus();
            }
          }}
          spellCheck
        />

        <textarea
          ref={bodyRef}
          className="note-editor-body w-full border-0 bg-transparent text-[1.125rem] leading-[1.45] text-fg placeholder:text-subtle"
          placeholder="Začni písať…"
          value={note.body}
          onChange={(e) => {
            updateNote(note.id, { body: e.target.value });
            scheduleSavedFlash();
          }}
          spellCheck
        />

        {looksLikeCode(note.body) && (
          <div className="mt-8 overflow-hidden rounded-[1.25rem] bg-code-bg px-6 py-6 ring-1 ring-white/[0.06]">
            <div className="mb-4 flex justify-end">
              <span className="text-[0.75rem] font-medium text-muted">
                Developer Notes
              </span>
            </div>
            <div className="mb-5 h-px bg-white/10" />
            <pre className="m-0 overflow-x-auto font-mono text-[0.95rem] leading-[1.55] tracking-[0.02em] text-[#e8eef5]">
              <code>{codeBodyOnly(note.body)}</code>
            </pre>
            {hashtagsFrom(note.body).length > 0 && (
              <p className="mt-6 m-0 font-mono text-[0.8125rem] text-hashtag">
                {hashtagsFrom(note.body).join(" ")}
              </p>
            )}
          </div>
        )}
      </div>

      <footer
        className="sticky bottom-0 border-t border-separator/40 bg-bg/90 px-4 py-2 text-center text-[0.75rem] text-muted backdrop-blur-xl"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        Upravené <ClientDate ts={note.updatedAt} /> · automaticky uložené
      </footer>
    </div>
  );
}

function looksLikeCode(body: string) {
  return (
    /function\s|=>|while\s*\(|async\s|;\s*$/m.test(body) ||
    body.includes("();") ||
    body.includes("{")
  );
}

function codeBodyOnly(body: string) {
  const lines = body.split("\n");
  const out: string[] = [];
  for (const line of lines) {
    if (/^\s*#/.test(line) && !line.includes("(")) break;
    out.push(line);
  }
  return out.join("\n").trimEnd();
}

function hashtagsFrom(body: string) {
  return body.match(/#[\wÁ-ž]+/gi) ?? [];
}
