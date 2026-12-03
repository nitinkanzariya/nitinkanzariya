import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { content, getProject } from "@/lib/content";
import { MarginNote, Section } from "@/components/ui/Section";
import { TechList } from "@/components/ui/TechChip";
import { Reveal } from "@/components/ui/Reveal";

export function Now() {
  const { now } = content;
  const studies = now.caseStudies
    .map((id) => getProject(id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <Section
      id="now"
      index="01"
      label={now.sectionTitle}
      title={now.headline}
      intro="A snapshot of my current role and the last few things I shipped."
      margin={<MarginNote>{`// updated ${now.updated.toLowerCase()}`}</MarginNote>}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Reveal className="card p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">current role</p>
              <h3 className="mt-2 text-xl">{now.role.title}</h3>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                <Lock className="h-3.5 w-3.5" /> {now.role.company}
              </p>
            </div>
            <span className="chip shrink-0">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-ok" />
              {now.role.period.split("–")[0].trim().toLowerCase()} →
            </span>
          </div>
          <p className="mt-5 text-[0.95rem] text-fg">{now.role.summary}</p>

          <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {now.metrics.map((m) => (
              <div key={m.label} className="bg-elev px-3 py-3">
                <dt className="sr-only">{m.label}</dt>
                <dd>
                  <span className="block font-mono text-xl text-strong">{m.value}</span>
                  <span className="mt-0.5 block text-[0.72rem] leading-tight text-muted">{m.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <p className="label mt-6 mb-2">stack in use</p>
          <TechList items={now.stack} />
        </Reveal>

        <Reveal delay={0.06} className="card p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <p className="label">shipping log</p>
            <span className="font-mono text-[0.7rem] text-faint">git log --oneline --author=me</span>
          </div>
          <ol className="mt-4 divide-y divide-line">
            {now.shipping.map((s) => (
              <li key={s.title} className="grid gap-1 py-4 sm:grid-cols-[84px_1fr] sm:gap-4">
                <span className="font-mono text-xs text-accent">{s.date.toLowerCase()}</span>
                <div>
                  <p className="font-medium text-strong">{s.title}</p>
                  <p className="mt-1 text-sm text-muted">{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {studies.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.id}`}
            className="group card card-hover flex items-center justify-between gap-4 p-4"
          >
            <span>
              <span className="label">case study</span>
              <span className="mt-1 block font-medium text-strong">{p.title}</span>
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        ))}
      </div>
    </Section>
  );
}
