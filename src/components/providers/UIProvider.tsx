"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface UIContextValue {
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  askOpen: boolean;
  /** Open the Ask panel, optionally sending a question straight away. */
  openAsk: (question?: string) => void;
  closeAsk: () => void;
  pendingQuestion: string | null;
  clearPendingQuestion: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);

  const openAsk = useCallback((question?: string) => {
    setPaletteOpen(false);
    if (question && question.trim()) setPendingQuestion(question.trim());
    setAskOpen(true);
  }, []);
  const closeAsk = useCallback(() => setAskOpen(false), []);
  const clearPendingQuestion = useCallback(() => setPendingQuestion(null), []);

  // ⌘K / Ctrl+K toggles the command palette from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({
      paletteOpen,
      setPaletteOpen,
      askOpen,
      openAsk,
      closeAsk,
      pendingQuestion,
      clearPendingQuestion,
    }),
    [paletteOpen, askOpen, openAsk, closeAsk, pendingQuestion, clearPendingQuestion],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
