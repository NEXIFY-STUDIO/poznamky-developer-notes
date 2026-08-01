import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { DeveloperNoteCard } from "@/components/developer-note-card";
import { InstallHint } from "@/components/install-hint";
import { PwaRegister } from "@/components/pwa-register";
import { QUOTES, codeToString } from "@/lib/quotes";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/")({
  component: DeveloperNotesApp,
});

function DeveloperNotesApp() {
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const quote = QUOTES[index]!;

  const go = useCallback((dir: -1 | 1) => {
    setIndex((i) => (i + dir + QUOTES.length) % QUOTES.length);
    setCopied(false);
  }, []);

  const copyCode = useCallback(async () => {
    const text = codeToString(quote.lines);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Kód skopírovaný");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Kopírovanie zlyhalo");
    }
  }, [quote.lines]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && !e.shiftKey) {
        const sel = window.getSelection()?.toString();
        if (!sel) {
          e.preventDefault();
          void copyCode();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, copyCode]);

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0]?.clientX ?? 0;
      startY = e.touches[0]?.clientY ?? 0;
    };
    const onEnd = (e: TouchEvent) => {
      const endX = e.changedTouches[0]?.clientX ?? 0;
      const endY = e.changedTouches[0]?.clientY ?? 0;
      const dx = endX - startX;
      const dy = endY - startY;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) go(1);
      else go(-1);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [go]);

  return (
    <main
      className="relative flex min-h-dvh flex-col items-center justify-center bg-bg px-5"
      style={{
        paddingTop: "max(1.5rem, env(safe-area-inset-top))",
        paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
        paddingLeft: "max(1.25rem, env(safe-area-inset-left))",
        paddingRight: "max(1.25rem, env(safe-area-inset-right))",
      }}
    >
      <PwaRegister />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[28%] h-[42vmax] w-[42vmax] -translate-x-1/2 rounded-full bg-hashtag/[0.04] blur-3xl" />
      </div>

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center gap-6">
        <DeveloperNoteCard key={quote.id} quote={quote} animate />

        <div className="flex w-full max-w-[26rem] items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]"
            aria-label="Predchádzajúci quote"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2" aria-hidden>
            {QUOTES.map((q, i) => (
              <span
                key={q.id}
                className={[
                  "h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-5 bg-hashtag" : "w-1.5 bg-divider",
                ].join(" ")}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]"
            aria-label="Ďalší quote"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void copyCode()}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-hashtag" />
              Skopírované
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Kopírovať kód
            </>
          )}
        </button>

        <p className="m-0 max-w-xs text-center text-[0.7rem] leading-relaxed text-muted/70">
          Swipe alebo šípky · iPhone Air ready · PWA
        </p>
      </div>

      <InstallHint />
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          className: "!bg-surface !border-border !text-fg",
        }}
      />
    </main>
  );
}
