"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GitBranch, Mail } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { content, site } from "@/lib/content";

function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    // Zone label comes from site.timezone (e.g. "IST" for Asia/Kolkata) instead of being hard-coded.
    const fmt = new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: site.timezone,
      timeZoneName: "short",
    });
    const tick = () => {
      const parts = fmt.formatToParts(new Date());
      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
      setTime(`${get("hour")}:${get("minute")} ${get("timeZoneName")}`.trim());
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time ?? "--:--"}</span>;
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t border-line">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-mono text-sm text-strong">
            nitin<span className="text-faint">/</span>kanzariya
          </p>
          <p className="mt-3 max-w-sm text-sm text-muted">
            {site.role}. I build multi-tenant SaaS products and AI features that are safe to ship.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={`mailto:${site.email}`} className="chip" aria-label="Email">
              <Mail className="h-3.5 w-3.5" /> email
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="chip" aria-label="GitHub">
              <Github className="h-3.5 w-3.5" /> github
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="chip" aria-label="LinkedIn">
              <Linkedin className="h-3.5 w-3.5" /> linkedin
            </a>
          </div>
        </div>
        <div>
          <p className="label mb-3">navigate</p>
          <ul className="space-y-2 text-sm">
            {content.navbar.links.map((l) => (
              <li key={l.link}>
                <Link href={l.link} className="text-muted hover:text-strong">
                  {l.text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-3">pages</p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/projects" className="text-muted hover:text-strong">
                All projects
              </Link>
            </li>
            <li>
              <Link href="/experience" className="text-muted hover:text-strong">
                Full experience
              </Link>
            </li>
            <li>
              <a href={site.resume} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-strong">
                Resume (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* editor-style status bar */}
      <div className="border-t border-line bg-elev">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 font-mono text-[0.7rem] text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-ok" />
              available
            </span>
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3 w-3" /> main
            </span>
            <span className="hidden sm:inline">next.js · typescript · tailwind</span>
          </div>
          <div className="flex items-center gap-x-5">
            <span>ahmedabad · <LocalTime /></span>
            <span>© {year} nitin kanzariya</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
