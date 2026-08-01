type CodeBlockProps = {
  lines: string[];
  animate?: boolean;
};

export function CodeBlock({ lines, animate = true }: CodeBlockProps) {
  return (
    <pre
      className="m-0 overflow-x-auto font-mono text-[clamp(0.95rem,4.2vw,1.125rem)] leading-[1.55] tracking-[0.02em] text-fg"
      aria-label="Code quote"
    >
      <code className="block whitespace-pre">
        {lines.map((line, i) => (
          <span
            key={i}
            className={animate ? "animate-line-in block" : "block"}
            style={animate ? { animationDelay: `${120 + i * 90}ms` } : undefined}
          >
            {line.length === 0 ? "\u00A0" : line}
          </span>
        ))}
      </code>
    </pre>
  );
}
