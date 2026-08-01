import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    const host = location.hostname;
    const okHost =
      window.isSecureContext ||
      host === "localhost" ||
      host === "127.0.0.1";
    if (!okHost) return;

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        // Check for updates periodically while app is open
        reg.update().catch(() => {});
        // Listen for controller change → optional soft reload once
        let refreshing = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (refreshing) return;
          refreshing = true;
          // Keep session; only reload if we want fresh shell — skip auto reload
        });
      } catch {
        /* preview / restricted SW */
      }
    };

    // Delay slightly so first paint isn't blocked
    const t = window.setTimeout(() => void register(), 400);
    return () => window.clearTimeout(t);
  }, []);

  return null;
}
