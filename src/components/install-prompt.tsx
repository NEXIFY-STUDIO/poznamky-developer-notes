import { useCallback, useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone() {
  if (typeof window === "undefined") return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true ||
    document.referrer.includes("android-app://")
  );
}

function isIos() {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome|Android/.test(ua);
}

const DISMISS_KEY = "dn-install-dismissed-v2";

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [show, setShow] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true);
      return;
    }
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShow(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setShow(false);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);

    // iOS: no beforeinstallprompt — show manual steps
    if (isIos()) {
      const t = window.setTimeout(() => setShow(true), 1600);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBip);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }

    // Desktop/Android without bip yet: still offer install entry after delay
    const t = window.setTimeout(() => {
      if (!isStandalone()) setShow(true);
    }, 4000);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = useCallback(() => {
    setShow(false);
    setIosHelp(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const install = useCallback(async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setShow(false);
      }
      setDeferred(null);
      return;
    }
    if (isIos()) {
      setIosHelp(true);
      return;
    }
    // Fallback: open help text
    setIosHelp(true);
  }, [deferred]);

  if (installed) return null;
  if (!show) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-50 px-4"
      style={{
        paddingBottom: "max(5.75rem, calc(env(safe-area-inset-bottom) + 4.5rem))",
      }}
      role="dialog"
      aria-label="Inštalácia aplikácie"
    >
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-separator bg-surface/95 shadow-[0_16px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <div className="flex items-start gap-3 px-4 pt-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg">
            <Download className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[1rem] font-semibold text-fg">
              Pridať na plochu
            </p>
            <p className="mt-1 m-0 text-[0.8125rem] leading-relaxed text-muted">
              Nainštaluj <span className="text-fg/90">Poznámky</span> ako appku —
              offline, full screen, poznámky ostanú v localStorage (5 MB) na tomto
              zariadení.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-lg p-2 text-muted active:bg-elevated"
            aria-label="Zavrieť"
            onClick={dismiss}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {iosHelp || (isIos() && !deferred) ? (
          <div className="mx-4 mt-3 rounded-xl bg-bg/80 px-3 py-3 text-[0.8125rem] leading-relaxed text-muted">
            <p className="m-0 mb-2 font-medium text-fg">
              {isIos() ? "iPhone / iPad (Safari)" : "Inštalácia v prehliadači"}
            </p>
            <ol className="m-0 list-decimal space-y-1.5 pl-4">
              {isIos() ? (
                <>
                  <li>
                    Ťukni na{" "}
                    <Share className="inline h-3.5 w-3.5 text-link" aria-hidden />{" "}
                    <strong className="text-fg">Zdieľať</strong>
                  </li>
                  <li>
                    Zvoľ{" "}
                    <strong className="text-fg">Pridať na plochu</strong> / Add
                    to Home Screen
                  </li>
                  <li>
                    Potvrď <strong className="text-fg">Pridať</strong>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Menu prehliadača (⋮ alebo ⋯) →{" "}
                    <strong className="text-fg">Nainštalovať aplikáciu</strong>
                  </li>
                  <li>
                    Alebo ikona inštalácie v adresnom riadku
                  </li>
                </>
              )}
            </ol>
            {isIos() && !isSafari() && (
              <p className="mt-2 m-0 text-[0.75rem] text-accent">
                Tip: na iOS otvor túto stránku v Safari — iné prehliadače často
                nepodporujú „Add to Home Screen“.
              </p>
            )}
          </div>
        ) : null}

        <div className="flex gap-2 p-4">
          <button
            type="button"
            onClick={dismiss}
            className="h-11 flex-1 rounded-xl bg-elevated text-[0.9375rem] font-medium text-fg active:opacity-80"
          >
            Neskôr
          </button>
          <button
            type="button"
            onClick={() => void install()}
            className="h-11 flex-[1.3] rounded-xl bg-accent text-[0.9375rem] font-semibold text-accent-fg active:opacity-90"
          >
            {deferred ? "Inštalovať" : isIos() ? "Ako na iPhone" : "Ako nainštalovať"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Compact header button for install */
export function InstallHeaderButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [standalone, setStandalone] = useState(true);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    setStandalone(isStandalone());
    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", () => setStandalone(true));
    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  if (standalone) return null;

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          if (deferred) {
            await deferred.prompt();
            await deferred.userChoice;
            setDeferred(null);
            return;
          }
          setHelp(true);
        }}
        className="inline-flex h-11 items-center gap-1.5 rounded-full px-2.5 text-accent active:opacity-70"
        aria-label="Pridať na plochu"
        title="Pridať na plochu"
      >
        <Download className="h-5 w-5" strokeWidth={1.75} />
      </button>
      {help && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
          role="dialog"
        >
          <div className="w-full max-w-sm rounded-2xl bg-surface p-5 shadow-xl">
            <p className="m-0 text-[1.0625rem] font-semibold text-fg">
              Pridať na plochu
            </p>
            <p className="mt-2 m-0 text-[0.875rem] leading-relaxed text-muted">
              {isIos()
                ? "Safari → tlačidlo Zdieľať → Pridať na plochu. Aplikácia pobeží offline s poznámkami v localStorage (5 MB)."
                : "V menu prehliadača zvoľ „Nainštalovať aplikáciu“ alebo ikonu inštalácie v adresnom riadku."}
            </p>
            <button
              type="button"
              className="mt-4 h-11 w-full rounded-xl bg-accent font-semibold text-accent-fg"
              onClick={() => setHelp(false)}
            >
              Rozumiem
            </button>
          </div>
        </div>
      )}
    </>
  );
}
