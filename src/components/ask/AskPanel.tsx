"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, Square, X } from "lucide-react";
import { useUI } from "@/components/providers/UIProvider";
import { Markdownish } from "./Markdownish";
import { ASK_LIMITS } from "@/lib/limits";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

const SUGGESTIONS = [
  "What is he working on now?",
  "How does he approach a new feature?",
  "Has he built RAG systems?",
  "Is he available for freelance?",
];

export function AskPanel() {
  const { askOpen, closeAsk, pendingQuestion, clearPendingQuestion, paletteOpen } = useUI();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [offline, setOffline] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim().slice(0, ASK_LIMITS.messageChars);
      if (!question || streaming) return;
      const history: Msg[] = [...messages.filter((m) => !m.error), { role: "user", content: question }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setInput("");
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const setLast = (fn: (m: Msg) => Msg) =>
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = fn(next[next.length - 1]);
          return next;
        });

      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.slice(-ASK_LIMITS.historyMessages).map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          if (res.status === 503) setOffline(true);
          setLast(() => ({
            role: "assistant",
            content: json.error ?? "Something went wrong. Please try again.",
            error: true,
          }));
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setLast((m) => ({ ...m, content: m.content + chunk }));
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setLast(() => ({ role: "assistant", content: "Network error. Please try again.", error: true }));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && !last.content.trim()) {
            return [...prev.slice(0, -1), { ...last, content: "(stopped)", error: true }];
          }
          return prev;
        });
      }
    },
    [messages, streaming],
  );

  // Questions handed over from buttons or the command palette.
  useEffect(() => {
    if (askOpen && pendingQuestion && !streaming) {
      clearPendingQuestion();
      void send(pendingQuestion);
    }
  }, [askOpen, pendingQuestion, streaming, send, clearPendingQuestion]);

  // While open: focus the input, lock page scroll, and restore focus on close.
  useEffect(() => {
    if (!askOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [askOpen]);

  useEffect(() => {
    // The command palette handles its own Escape; don't close both at once.
    if (!askOpen || paletteOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [askOpen, paletteOpen, closeAsk]);

  // Keep Tab / Shift+Tab inside the panel (it's a modal dialog).
  const trapFocus = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  const stop = () => abortRef.current?.abort();
  const reset = () => {
    stop();
    setMessages([]);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <AnimatePresence>
      {askOpen ? (
        <>
          <motion.div
            key="ask-overlay"
            className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAsk}
            aria-hidden="true"
          />
          <motion.aside
            key="ask-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Ask about Nitin"
            ref={panelRef}
            onKeyDown={trapFocus}
            className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-[460px] flex-col border-l border-line bg-bg shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-sm text-strong">~/ask-nitin</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[0.66rem] text-faint">
                  <span className={`h-1.5 w-1.5 rounded-full ${offline ? "bg-danger" : "pulse-dot bg-ok"}`} />
                  {offline ? "offline" : "ai guide · answers from this site's content"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {messages.length ? (
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-strong"
                    aria-label="Start a new conversation"
                    title="New conversation"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={closeAsk}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-strong"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
              {messages.length === 0 ? (
                <div>
                  <p className="text-sm text-fg">
                    Hi! I can answer questions about Nitin&apos;s work, how he builds things and whether he&apos;s a
                    fit for your team. Try one of these:
                  </p>
                  <ul className="mt-4 space-y-2">
                    {SUGGESTIONS.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => void send(s)}
                          className="w-full rounded-lg border border-line bg-elev px-3 py-2.5 text-left text-sm text-fg transition-colors hover:border-accent-line hover:text-strong"
                        >
                          <span className="mr-2 font-mono text-accent">❯</span>
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {offline ? (
                    <p className="mt-6 text-sm text-muted">
                      The assistant is offline right now. Browse <a className="link" href="/projects">projects</a> or{" "}
                      <a className="link" href="/#contact">send a message</a> instead.
                    </p>
                  ) : null}
                </div>
              ) : (
                <ol className="space-y-5">
                  {messages.map((m, i) => (
                    <li key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                      {m.role === "user" ? (
                        <p className="max-w-[85%] rounded-xl rounded-br-sm bg-surface-2 px-3.5 py-2 text-sm text-strong">
                          {m.content}
                        </p>
                      ) : (
                        <div className={`text-sm ${m.error ? "text-muted" : "text-fg"}`}>
                          <p className="mb-1 font-mono text-[0.66rem] text-faint">assistant</p>
                          {m.content ? (
                            <Markdownish text={m.content} />
                          ) : (
                            <span className="caret text-faint">thinking</span>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <form onSubmit={onSubmit} className="border-t border-line p-3">
              <div className="flex items-end gap-2 rounded-xl border border-line bg-elev p-2 focus-within:border-accent-line">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={1}
                  maxLength={ASK_LIMITS.messageChars}
                  placeholder="Ask about Nitin's work…"
                  aria-label="Your question"
                  className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-strong outline-none placeholder:text-faint"
                />
                {streaming ? (
                  <button
                    type="button"
                    onClick={stop}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-strong"
                    aria-label="Stop generating"
                  >
                    <Square className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-fg disabled:opacity-40"
                    aria-label="Send"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 px-1 font-mono text-[0.62rem] text-faint">
                AI answers (Google Gemini) can be wrong. Check the linked pages. This site doesn&apos;t store your chat.
              </p>
            </form>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
