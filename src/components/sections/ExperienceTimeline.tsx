"use client";

import { useState } from "react";
import type { ExperienceItem } from "@/lib/content";
import { TechList } from "@/components/ui/TechChip";

/** One role in the notebook timeline. Client-only for the expand toggle. */
export function TimelineItem({
  item,
  initiallyOpen = false,
  maxAchievements = 3,
}: {
  item: ExperienceItem;
  initiallyOpen?: boolean;
  maxAchievements?: number;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const shown = open ? item.achievements : item.achievements.slice(0, maxAchievements);
  const hasMore = item.achievements.length > maxAchievements;

  return (
    <li className="relative grid gap-2 pb-12 pl-6 last:pb-0 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-8 sm:pl-0">
      {/* rail */}
      <span className="absolute left-0 top-2 h-full w-px bg-line sm:left-[166px]" aria-hidden="true" />
      <span
        className={`absolute left-[-4px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg sm:left-[161px] ${
          item.current ? "bg-accent" : "bg-line-strong"
        }`}
        aria-hidden="true"
      />
      <div className="sm:pt-0.5 sm:text-right">
        <p className="font-mono text-xs text-muted">{item.period.toLowerCase()}</p>
        {item.current ? <p className="mt-1 font-mono text-[0.68rem] text-accent">● now</p> : null}
      </div>
      <div>
        <h3 className="text-lg">{item.role}</h3>
        <p className="mt-0.5 text-sm text-muted">
          {item.company} · {item.location}
        </p>
        <p className="mt-3 text-[0.95rem] text-fg">{item.description}</p>
        <ul className="mt-3 space-y-1.5">
          {shown.map((a) => (
            <li key={a} className="flex gap-2 text-sm text-fg">
              <span className="font-mono text-faint">–</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
        {hasMore ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-2 font-mono text-xs text-muted hover:text-accent"
            aria-expanded={open}
          >
            {open ? "− show less" : `+ ${item.achievements.length - maxAchievements} more`}
          </button>
        ) : null}
        <TechList items={item.technologies} max={8} className="mt-4" />
      </div>
    </li>
  );
}
