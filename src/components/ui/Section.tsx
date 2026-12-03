import type { ReactNode } from "react";
import { cn } from "./utils";

/**
 * Notebook-style section: a narrow "margin" column with the section number and
 * notes, and a wide content column.
 */
export function Section({
  id,
  index,
  label,
  title,
  intro,
  margin,
  children,
  className,
}: {
  id?: string;
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  margin?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("relative py-20 md:py-28", className)}>
      <div className="container-page">
        <div className="grid gap-x-10 gap-y-4 md:grid-cols-[160px_minmax(0,1fr)]">
          <div className="md:sticky md:top-24 md:self-start">
            <p className="label">
              <span className="text-accent">§{index}</span> · {label}
            </p>
            {margin ? <div className="mt-3 hidden md:block">{margin}</div> : null}
          </div>
          <div className="min-w-0">
            <h2 className="text-3xl sm:text-4xl">{title}</h2>
            {intro ? (
              <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{intro}</p>
            ) : null}
            <div className="mt-10">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A small mono annotation, e.g. "// updated nov 2026". */
export function MarginNote({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("whitespace-pre-line font-mono text-[0.72rem] leading-relaxed text-faint", className)}>{children}</p>;
}
