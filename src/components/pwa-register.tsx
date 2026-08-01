import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    // Only register in production-like / secure contexts
    if (!window.isSecureContext && location.hostname !== "localhost") return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* ignore — preview may not support SW */
    });
  }, []);
  return null;
}
