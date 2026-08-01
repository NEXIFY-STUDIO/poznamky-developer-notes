import { r as __toESM } from "../_runtime.mjs";
import { N as require_react, g as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ChevronLeft, i as ChevronRight, n as Share, o as Check, r as Copy, t as X } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C7x634rt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CodeBlock({ lines, animate = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
		className: "m-0 overflow-x-auto font-mono text-[clamp(0.95rem,4.2vw,1.125rem)] leading-[1.55] tracking-[0.02em] text-fg",
		"aria-label": "Code quote",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
			className: "block whitespace-pre",
			children: lines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: animate ? "animate-line-in block" : "block",
				style: animate ? { animationDelay: `${120 + i * 90}ms` } : void 0,
				children: line.length === 0 ? "\xA0" : line
			}, i))
		})
	});
}
function DeveloperNoteCard({ quote, animate = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: [
			"w-full max-w-[26rem] rounded-[var(--radius-card)] bg-surface",
			"px-8 py-9 sm:px-10 sm:py-11",
			"ring-1 ring-white/[0.04]",
			animate ? "animate-card-in" : ""
		].join(" "),
		"aria-label": quote.title,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "mb-5 flex items-center justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "m-0 font-sans text-[0.8125rem] font-medium tracking-[0.02em] text-muted",
					children: quote.title
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-7 h-px w-full bg-divider/80",
				role: "separator",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeBlock, {
				lines: quote.lines,
				animate
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "mt-9",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "m-0 font-mono text-[0.8125rem] font-medium tracking-[0.01em] text-hashtag",
					children: quote.hashtags.join(" ")
				})
			})
		]
	});
}
function isStandalone() {
	if (typeof window === "undefined") return true;
	const nav = window.navigator;
	return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}
function isIos() {
	if (typeof window === "undefined") return false;
	return /iPad|iPhone|iPod/.test(navigator.userAgent);
}
function InstallHint() {
	const [show, setShow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isStandalone()) return;
		if (!isIos()) return;
		if (sessionStorage.getItem("dn-install-dismissed")) return;
		const t = window.setTimeout(() => setShow(true), 1800);
		return () => window.clearTimeout(t);
	}, []);
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-auto fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
		role: "status",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-hashtag",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 text-sm font-medium text-fg",
						children: "Pridať na plochu"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 m-0 text-xs leading-relaxed text-muted",
						children: [
							"Share → ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-fg/90",
								children: "Add to Home Screen"
							}),
							" pre fullscreen režim na iPhone Air."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-border/40 hover:text-fg",
					"aria-label": "Zavrieť",
					onClick: () => {
						sessionStorage.setItem("dn-install-dismissed", "1");
						setShow(false);
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})
			]
		})
	});
}
function PwaRegister() {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (!("serviceWorker" in navigator)) return;
		if (!window.isSecureContext && location.hostname !== "localhost") return;
		navigator.serviceWorker.register("/sw.js").catch(() => {});
	}, []);
	return null;
}
var QUOTES = [
	{
		id: "repeat",
		title: "Developer Notes",
		lines: [
			"(function repeat() {",
			"  eat();",
			"  sleep();",
			"  love_yourself();",
			"  repeat();",
			"})();"
		],
		hashtags: [
			"#Quote",
			"#Programming",
			"#Selfcare"
		]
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
			"}"
		],
		hashtags: [
			"#Quote",
			"#Programming",
			"#Balance"
		]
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
			"}"
		],
		hashtags: [
			"#Quote",
			"#Mindset",
			"#Selfcare"
		]
	}
];
function codeToString(lines) {
	return lines.join("\n");
}
function DeveloperNotesApp() {
	const [index, setIndex] = (0, import_react.useState)(0);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const quote = QUOTES[index];
	const go = (0, import_react.useCallback)((dir) => {
		setIndex((i) => (i + dir + QUOTES.length) % QUOTES.length);
		setCopied(false);
	}, []);
	const copyCode = (0, import_react.useCallback)(async () => {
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
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "ArrowLeft") go(-1);
			if (e.key === "ArrowRight") go(1);
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && !e.shiftKey) {
				if (!window.getSelection()?.toString()) {
					e.preventDefault();
					copyCode();
				}
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [go, copyCode]);
	(0, import_react.useEffect)(() => {
		let startX = 0;
		let startY = 0;
		const onStart = (e) => {
			startX = e.touches[0]?.clientX ?? 0;
			startY = e.touches[0]?.clientY ?? 0;
		};
		const onEnd = (e) => {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative flex min-h-dvh flex-col items-center justify-center bg-bg px-5",
		style: {
			paddingTop: "max(1.5rem, env(safe-area-inset-top))",
			paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
			paddingLeft: "max(1.25rem, env(safe-area-inset-left))",
			paddingRight: "max(1.25rem, env(safe-area-inset-right))"
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PwaRegister, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": true,
				className: "pointer-events-none absolute inset-0 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute left-1/2 top-[28%] h-[42vmax] w-[42vmax] -translate-x-1/2 rounded-full bg-hashtag/[0.04] blur-3xl" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 flex w-full max-w-lg flex-col items-center gap-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeveloperNoteCard, {
						quote,
						animate: true
					}, quote.id),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex w-full max-w-[26rem] items-center justify-between gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => go(-1),
								className: "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]",
								"aria-label": "Predchádzajúci quote",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2",
								"aria-hidden": true,
								children: QUOTES.map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: ["h-1.5 rounded-full transition-all duration-300", i === index ? "w-5 bg-hashtag" : "w-1.5 bg-divider"].join(" ") }, q.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => go(1),
								className: "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]",
								"aria-label": "Ďalší quote",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void copyCode(),
						className: "inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-hashtag/40 hover:text-fg active:scale-[0.98]",
						children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-hashtag" }), "Skopírované"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), "Kopírovať kód"] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 max-w-xs text-center text-[0.7rem] leading-relaxed text-muted/70",
						children: "Swipe alebo šípky · iPhone Air ready · PWA"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallHint, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				theme: "dark",
				position: "top-center",
				toastOptions: { className: "!bg-surface !border-border !text-fg" }
			})
		]
	});
}
//#endregion
export { DeveloperNotesApp as component };
