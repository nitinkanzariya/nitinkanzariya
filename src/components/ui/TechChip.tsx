import Link from "next/link";
import { techHref } from "@/lib/content";
import { cn } from "./utils";

export function TechChip({
  tech,
  className,
  muted = false,
}: {
  tech: string;
  className?: string;
  muted?: boolean;
}) {
  return (
    <Link href={techHref(tech)} className={cn("chip", muted && "text-muted", className)}>
      {tech}
    </Link>
  );
}

export function TechList({
  items,
  max,
  className,
}: {
  items: string[];
  max?: number;
  className?: string;
}) {
  const shown = max ? items.slice(0, max) : items;
  const rest = max ? items.length - shown.length : 0;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {shown.map((t) => (
        <li key={t}>
          <TechChip tech={t} />
        </li>
      ))}
      {rest > 0 ? (
        <li>
          <span className="chip text-faint">+{rest}</span>
        </li>
      ) : null}
    </ul>
  );
}
