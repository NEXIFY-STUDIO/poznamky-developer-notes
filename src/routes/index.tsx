import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NoteEditor } from "@/components/note-editor";
import { NotesList } from "@/components/notes-list";
import { InstallPrompt } from "@/components/install-prompt";
import { PwaRegister } from "@/components/pwa-register";
import { useNotesStore } from "@/lib/notes-store";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/")({
  component: DeveloperNotesApp,
});

function DeveloperNotesApp() {
  const activeId = useNotesStore((s) => s.activeId);
  const lastStorageError = useNotesStore((s) => s.lastStorageError);
  const clearStorageError = useNotesStore((s) => s.clearStorageError);
  const createNote = useNotesStore((s) => s.createNote);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = useNotesStore.persist.onFinishHydration(() => {
      setReady(true);
    });
    if (useNotesStore.persist.hasHydrated()) setReady(true);
    setReady(true);
    return unsub;
  }, []);

  // PWA shortcut ?action=new
  useEffect(() => {
    if (!ready) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("action") === "new") {
        createNote();
        params.delete("action");
        const url =
          window.location.pathname +
          (params.toString() ? `?${params}` : "") +
          window.location.hash;
        window.history.replaceState({}, "", url);
      }
    } catch {
      /* ignore */
    }
  }, [ready, createNote]);

  // Storage full events + store errors
  useEffect(() => {
    const onFull = () => {
      toast.error("Úložisko plné (max 5 MB na zariadení)", {
        description: "Zmaž staršie poznámky alebo skráť text.",
      });
    };
    window.addEventListener("notes-storage-full", onFull);
    return () => window.removeEventListener("notes-storage-full", onFull);
  }, []);

  useEffect(() => {
    if (!lastStorageError) return;
    toast.error(lastStorageError);
    clearStorageError();
  }, [lastStorageError, clearStorageError]);

  return (
    <>
      <PwaRegister />
      {!ready ? (
        <div className="flex min-h-dvh items-center justify-center bg-bg text-muted">
          <span className="text-sm">Načítavam poznámky…</span>
        </div>
      ) : activeId ? (
        <NoteEditor noteId={activeId} />
      ) : (
        <NotesList />
      )}
      <InstallPrompt />
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          className: "!bg-surface !border-separator !text-fg",
        }}
      />
    </>
  );
}
