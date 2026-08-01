import { useEffect, useState } from "react";
import { formatNoteDate } from "@/lib/notes-store";

/** Renders relative note dates only after mount to avoid SSR hydration drift. */
export function ClientDate({
  ts,
  className,
  fallback = "—",
}: {
  ts: number;
  className?: string;
  fallback?: string;
}) {
  const [text, setText] = useState(fallback);

  useEffect(() => {
    setText(formatNoteDate(ts));
  }, [ts]);

  return (
    <span className={className} suppressHydrationWarning>
      {text}
    </span>
  );
}

export function ClientDateTime({
  ts,
  className,
}: {
  ts: number;
  className?: string;
}) {
  const [text, setText] = useState("");

  useEffect(() => {
    const d = new Date(ts);
    setText(
      d.toLocaleString("sk-SK", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  }, [ts]);

  return (
    <span className={className} suppressHydrationWarning>
      {text || "\u00A0"}
    </span>
  );
}
