export type DeveloperQuote = {
  id: string;
  title: string;
  lines: string[];
  hashtags: string[];
};

export const QUOTES: DeveloperQuote[] = [
  {
    id: "repeat",
    title: "Developer Notes",
    lines: [
      "(function repeat() {",
      "  eat();",
      "  sleep();",
      "  love_yourself();",
      "  repeat();",
      "})();",
    ],
    hashtags: ["#Quote", "#Programming", "#Selfcare"],
  },
  {
    id: "compile",
    title: "Developer Notes",
    lines: [
      "async function day() {",
      "  await coffee();",
      "  await ship();",
      "  await rest();",
      "  return smile();",
      "}",
    ],
    hashtags: ["#Quote", "#Programming", "#Balance"],
  },
  {
    id: "debug",
    title: "Developer Notes",
    lines: [
      "while (alive) {",
      "  breathe();",
      "  learn();",
      "  be_kind();",
      "  continue;",
      "}",
    ],
    hashtags: ["#Quote", "#Mindset", "#Selfcare"],
  },
];

export function codeToString(lines: string[]) {
  return lines.join("\n");
}
