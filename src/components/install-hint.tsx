import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";

function isStandalone() {
  if (typeof window === "undefined") return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function isIos() {
  if (typeof window === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function InstallHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (!isIos()) return;
    const dismissed = sessionStorage.getItem("dn-install-dismissed");
    if (dismissed) return;
    const t = window.setTimeout(() => setShow(true), 1800);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="status"
    >
      <div className="mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-md">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-hashtag">
          <Share className="h-4 w-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm font-medium text-fg">
            Pridať na plochu
          </p>
          <p className="mt-1 m-0 text-xs leading-relaxed text-muted">
            Share → <span className="text-fg/90">Add to Home Screen</span> pre
            fullscreen režim na iPhone Air.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-border/40 hover:text-fg"
          aria-label="Zavrieť"
          onClick={() => {
            sessionStorage.setItem("dn-install-dismissed", "1");
            setShow(false);
          }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
