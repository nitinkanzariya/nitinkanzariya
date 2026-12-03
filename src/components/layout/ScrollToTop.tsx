"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * After a client-side route change, scroll to the hash target (if any) or the top.
 * Skips the first render (the browser handles initial loads, reloads and initial
 * hashes) and Back/Forward navigation (so the browser can restore the previous
 * scroll position instead of jumping to the top).
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const isFirst = useRef(true);
  const fromHistory = useRef(false);

  useEffect(() => {
    const onPop = () => {
      fromHistory.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }
    const hash = window.location.hash;
    if (hash) {
      const t = window.setTimeout(() => {
        let id = hash.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {
          /* malformed escape: use the raw id */
        }
        document.getElementById(id)?.scrollIntoView();
      }, 60);
      return () => window.clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
