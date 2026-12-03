"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { NODE_H, NODE_W, type Diagram } from "@/data/diagrams";
import { edgeSegment } from "./geometry";

/** Interactive, data-driven SVG architecture diagram. */
export function ArchitectureDiagram({ diagram }: { diagram: Diagram }) {
  const nodesById = useMemo(
    () => Object.fromEntries(diagram.nodes.map((n) => [n.id, n])),
    [diagram.nodes],
  );
  const firstMine = diagram.nodes.find((n) => n.mine) ?? diagram.nodes[0];
  const [selected, setSelected] = useState<string>(firstMine.id);
  const [hovered, setHovered] = useState<string | null>(null);
  const focusId = hovered ?? selected;

  const connected = useMemo(() => {
    const set = new Set<string>([focusId]);
    for (const e of diagram.edges) {
      if (e.from === focusId) set.add(e.to);
      if (e.to === focusId) set.add(e.from);
    }
    return set;
  }, [diagram.edges, focusId]);

  const active = nodesById[selected];
  const markerId = `arrow-${diagram.id}`;
  const markerActiveId = `arrow-active-${diagram.id}`;

  const onKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <figure>
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="font-mono text-xs text-strong">{diagram.title}</p>
          <div className="flex items-center gap-4 font-mono text-[0.68rem] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-accent-line bg-accent-soft" />
              {diagram.ownership === "solo" ? "built by me (all)" : "built / extended by me"}
            </span>
            {diagram.ownership === "partial" ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-line-strong bg-elev" />
                platform
              </span>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto bg-sunken/40">
          <svg
            viewBox={`0 0 ${diagram.width} ${diagram.height}`}
            className="h-auto w-full min-w-[720px]"
            role="group"
            aria-label={`${diagram.title}. Select a component to read about it.`}
          >
            <defs>
              <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="var(--line-strong)" />
              </marker>
              <marker id={markerActiveId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" />
              </marker>
            </defs>

            {diagram.edges.map((e) => {
              const a = nodesById[e.from];
              const b = nodesById[e.to];
              if (!a || !b) return null;
              const seg = edgeSegment(a, b);
              const on = e.from === focusId || e.to === focusId;
              const mx = (seg.x1 + seg.x2) / 2;
              const my = (seg.y1 + seg.y2) / 2;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <line
                    {...seg}
                    stroke={on ? "var(--accent)" : "var(--line-strong)"}
                    strokeWidth={on ? 1.75 : 1.25}
                    strokeDasharray={on ? undefined : "4 4"}
                    markerEnd={`url(#${on ? markerActiveId : markerId})`}
                    style={{ transition: "stroke 150ms ease" }}
                  />
                  {e.label ? (
                    <g>
                      <rect
                        x={mx - (e.label.length * 6.1 + 12) / 2}
                        y={my - 9}
                        width={e.label.length * 6.1 + 12}
                        height={18}
                        rx={4}
                        fill="var(--bg)"
                        stroke={on ? "var(--accent-line)" : "var(--line)"}
                      />
                      <text
                        x={mx}
                        y={my + 3.5}
                        textAnchor="middle"
                        fontFamily="var(--font-mono)"
                        fontSize="10"
                        fill={on ? "var(--fg-strong)" : "var(--muted)"}
                      >
                        {e.label}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {diagram.nodes.map((n) => {
              const isSel = n.id === selected;
              const dim = !connected.has(n.id);
              return (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${n.label}${n.sub ? `, ${n.sub}` : ""}${n.mine ? ", built by me" : ""}`}
                  onClick={() => setSelected(n.id)}
                  onKeyDown={(e) => onKey(e, n.id)}
                  onMouseEnter={() => setHovered(n.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(n.id)}
                  onBlur={() => setHovered(null)}
                  className="cursor-pointer outline-none"
                  style={{ opacity: dim ? 0.45 : 1, transition: "opacity 150ms ease" }}
                >
                  <rect
                    x={n.x - NODE_W / 2}
                    y={n.y - NODE_H / 2}
                    width={NODE_W}
                    height={NODE_H}
                    rx={9}
                    fill={n.mine ? "var(--accent-soft)" : "var(--bg-elev)"}
                    stroke={isSel ? "var(--accent)" : n.mine ? "var(--accent-line)" : "var(--line-strong)"}
                    strokeWidth={isSel ? 2 : 1}
                  />
                  <text
                    x={n.x}
                    y={n.sub ? n.y - 3 : n.y + 4.5}
                    textAnchor="middle"
                    fontFamily="var(--font-sans)"
                    fontSize="13"
                    fontWeight={600}
                    fill="var(--fg-strong)"
                  >
                    {n.label}
                  </text>
                  {n.sub ? (
                    <text
                      x={n.x}
                      y={n.y + 14}
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fontSize="10"
                      fill="var(--muted)"
                    >
                      {n.sub}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>

        {active ? (
          <div className="border-t border-line px-4 py-4 sm:px-5" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-strong">{active.label}</p>
              {active.sub ? <span className="font-mono text-[0.7rem] text-muted">{active.sub}</span> : null}
              {active.mine ? (
                <span className="chip border-accent-line text-accent">built by me</span>
              ) : (
                <span className="chip text-muted">platform</span>
              )}
            </div>
            <p className="mt-2 max-w-3xl text-sm text-fg">{active.detail}</p>
            <p className="mt-2 font-mono text-[0.68rem] text-faint">
              click or tab through the nodes · scroll sideways on small screens
            </p>
          </div>
        ) : null}
      </div>

      <figcaption className="mt-2 font-mono text-[0.7rem] text-faint">{diagram.caption}</figcaption>

      <details className="mt-4 rounded-lg border border-line bg-elev px-4 py-3">
        <summary className="cursor-pointer font-mono text-xs text-muted">list view: all components</summary>
        <ol className="mt-3 space-y-3">
          {diagram.nodes.map((n) => (
            <li key={n.id} className="text-sm">
              <span className="font-medium text-strong">{n.label}</span>
              {n.mine ? <span className="ml-2 font-mono text-[0.68rem] text-accent">built by me</span> : null}
              <p className="mt-0.5 text-muted">{n.detail}</p>
            </li>
          ))}
        </ol>
      </details>
    </figure>
  );
}
