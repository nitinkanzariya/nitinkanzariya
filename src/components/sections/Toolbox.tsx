import Link from "next/link";
import { content, techHref, techUsage } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

export function Toolbox() {
  const { skills } = content;

  return (
    <Section
      id="toolbox"
      index="05"
      label={skills.sectionTitle}
      title={skills.headline}
      intro={skills.description}
    >
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {skills.categories.map((cat, i) => (
          <Reveal key={cat.title} delay={i * 0.04} className="bg-bg p-5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-muted">{cat.title}</h3>
            <ul className="mt-4 space-y-0.5">
              {cat.items.map((item) => {
                const n = techUsage(item);
                return (
                  <li key={item}>
                    <Link
                      href={techHref(item)}
                      className="group flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 -mx-2 text-sm text-fg transition-colors hover:bg-surface-2 hover:text-strong"
                    >
                      <span>{item}</span>
                      <span
                        className="font-mono text-[0.68rem] text-faint group-hover:text-accent"
                        title={`Used in ${n} project${n === 1 ? "" : "s"} / role${n === 1 ? "" : "s"}`}
                      >
                        {n > 0 ? `×${n}` : "·"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}
      </div>

      <div className="mt-8">
        <p className="label mb-3">also comfortable with</p>
        <ul className="flex flex-wrap gap-1.5">
          {skills.otherSkills.map((s) => (
            <li key={s}>
              <Link href={techHref(s)} className="chip text-muted">
                {s}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
