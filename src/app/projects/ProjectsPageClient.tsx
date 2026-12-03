"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Category, Project } from "@/lib/content";
import { ProjectCard } from "@/components/projects/ProjectCard";

const lc = (s: string) => s.toLowerCase();

export default function ProjectsPageClient({
  projects,
  categories,
  techs,
}: {
  projects: Project[];
  categories: Category[];
  techs: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "";
  const selectedTech = useMemo(() => (params.get("tech") ?? "").split(",").filter(Boolean), [params]);
  const [showAllTech, setShowAllTech] = useState(false);
  const [term, setTerm] = useState(q);
  // only sync from the URL when filters are cleared, to avoid fighting fast typing
  useEffect(() => {
    if (!q) setTerm("");
  }, [q]);

  const update = (next: { q?: string; cat?: string; tech?: string[] }) => {
    const sp = new URLSearchParams(params.toString());
    const set = (k: string, v: string) => (v ? sp.set(k, v) : sp.delete(k));
    if (next.q !== undefined) set("q", next.q);
    if (next.cat !== undefined) set("cat", next.cat);
    if (next.tech !== undefined) set("tech", next.tech.join(","));
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    const query = lc(q.trim());
    return projects.filter((p) => {
      if (cat && !p.category.some((c) => lc(c) === lc(cat))) return false;
      const stack = [...p.tags, ...p.libraries].map(lc);
      if (selectedTech.length && !selectedTech.every((t) => stack.includes(lc(t)))) return false;
      if (query) {
        const hay = lc([p.title, p.subtitle, p.description, ...p.features, ...p.tags, ...p.libraries].join(" "));
        return query.split(/\s+/).every((word) => hay.includes(word));
      }
      return true;
    });
  }, [projects, q, cat, selectedTech]);

  const toggleTech = (t: string) =>
    update({
      tech: selectedTech.some((x) => lc(x) === lc(t))
        ? selectedTech.filter((x) => lc(x) !== lc(t))
        : [...selectedTech, t],
    });

  const visibleTechs = showAllTech ? techs : techs.slice(0, 18);
  const active = !!(q || cat || selectedTech.length);

  return (
    <div className="mt-10">
      <div className="card space-y-4 p-4 sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              update({ q: e.target.value });
            }}
            placeholder="Search by name, feature or tech (e.g. rag, stripe, mcp)"
            className="input pl-9"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <span className="label mr-1 w-16">type</span>
          <button type="button" className="chip" data-active={!cat} onClick={() => update({ cat: "" })}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              data-active={lc(cat) === lc(c)}
              aria-pressed={lc(cat) === lc(c)}
              onClick={() => update({ cat: lc(cat) === lc(c) ? "" : c })}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by technology">
          <span className="label mr-1 w-16">tech</span>
          {visibleTechs.map((t) => {
            const on = selectedTech.some((x) => lc(x) === lc(t));
            return (
              <button key={t} type="button" className="chip" data-active={on} aria-pressed={on} onClick={() => toggleTech(t)}>
                {t}
              </button>
            );
          })}
          {techs.length > 18 ? (
            <button type="button" className="font-mono text-xs text-muted hover:text-accent" onClick={() => setShowAllTech((s) => !s)}>
              {showAllTech ? "− fewer" : `+ ${techs.length - 18} more`}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="font-mono text-xs text-muted" aria-live="polite">
          {filtered.length} of {projects.length} projects
        </p>
        {active ? (
          <button
            type="button"
            onClick={() => router.replace(pathname, { scroll: false })}
            className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-accent"
          >
            <X className="h-3.5 w-3.5" /> clear filters
          </button>
        ) : null}
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="card mt-4 p-10 text-center">
          <p className="text-strong">Nothing matches those filters.</p>
          <p className="mt-1 text-sm text-muted">Try fewer filters, or a broader search term.</p>
        </div>
      )}
    </div>
  );
}
