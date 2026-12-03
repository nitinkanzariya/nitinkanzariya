"use client";

import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { useUI } from "@/components/providers/UIProvider";

/** Opens the "Ask about me" panel, optionally with a question pre-sent. */
export function AskButton({
  question,
  className,
  children,
  icon = true,
}: {
  question?: string;
  className?: string;
  children: ReactNode;
  icon?: boolean;
}) {
  const { openAsk } = useUI();
  return (
    <button type="button" onClick={() => openAsk(question)} className={className}>
      {icon ? <Sparkles className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}
