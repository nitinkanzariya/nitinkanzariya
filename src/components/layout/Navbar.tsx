"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, Sparkles, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useUI } from "@/components/providers/UIProvider";
import { content } from "@/lib/content";

const links = content.navbar.links;

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    const ids = links.map((l) => l.link.split("#")[1]).filter(Boolean);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

export function Navbar() {
  const pathname = usePathname();
  const { setPaletteOpen, openAsk } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // null until detected on the client, so Windows users don't see a "⌘K" flash.
  const [isMac, setIsMac] = useState<boolean | null>(null);
  const active = useActiveSection(pathname === "/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    setIsMac(/Mac|iPhone|iPad/i.test(nav.userAgentData?.platform || navigator.userAgent));
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
        scrolled || open
          ? "border-line bg-bg/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Nitin Kanzariya, home">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-accent font-mono text-sm font-bold text-accent-fg">
            nk
          </span>
          <span className="font-mono text-sm text-strong">
            nitin<span className="text-faint">/</span>kanzariya
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const id = l.link.split("#")[1];
            const isActive = active === id;
            return (
              <li key={l.link}>
                <Link
                  href={l.link}
                  className={`rounded-md px-2.5 py-1.5 font-mono text-[0.8rem] transition-colors ${
                    isActive ? "text-accent" : "text-muted hover:text-strong"
                  }`}
                  aria-current={isActive ? "location" : undefined}
                >
                  {l.text.toLowerCase()}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden h-9 items-center gap-2 rounded-lg border border-line px-2.5 text-muted transition-colors hover:border-line-strong hover:text-strong sm:inline-flex"
            aria-label="Open command palette"
          >
            <Search className="h-4 w-4" />
            <span className="font-mono text-xs">search</span>
            {isMac === null ? null : <span className="kbd">{isMac ? "⌘K" : "Ctrl K"}</span>}
          </button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted sm:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openAsk()}
            className="hidden h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-medium text-accent-fg transition hover:brightness-105 md:inline-flex"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-strong lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <ul className="container-page grid gap-1 py-4">
              {links.map((l) => (
                <li key={l.link}>
                  <Link
                    href={l.link}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-2 py-2.5 font-mono text-sm text-fg hover:bg-surface-2"
                  >
                    {l.text.toLowerCase()}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openAsk();
                  }}
                  className="btn btn-primary w-full"
                >
                  <Sparkles className="h-4 w-4" /> Ask AI about me
                </button>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
