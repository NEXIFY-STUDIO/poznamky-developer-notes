import { CodeBlock } from "@/components/code-block";
import type { DeveloperQuote } from "@/lib/quotes";

type DeveloperNoteCardProps = {
  quote: DeveloperQuote;
  animate?: boolean;
};

export function DeveloperNoteCard({
  quote,
  animate = true,
}: DeveloperNoteCardProps) {
  return (
    <article
      className={[
        "w-full max-w-[26rem] rounded-[var(--radius-card)] bg-surface",
        "px-8 py-9 sm:px-10 sm:py-11",
        "ring-1 ring-white/[0.04]",
        animate ? "animate-card-in" : "",
      ].join(" ")}
      aria-label={quote.title}
    >
      <header className="mb-5 flex items-center justify-end">
        <p className="m-0 font-sans text-[0.8125rem] font-medium tracking-[0.02em] text-muted">
          {quote.title}
        </p>
      </header>

      <div
        className="mb-7 h-px w-full bg-divider/80"
        role="separator"
        aria-hidden
      />

      <CodeBlock lines={quote.lines} animate={animate} />

      <footer className="mt-9">
        <p className="m-0 font-mono text-[0.8125rem] font-medium tracking-[0.01em] text-hashtag">
          {quote.hashtags.join(" ")}
        </p>
      </footer>
    </article>
  );
}
