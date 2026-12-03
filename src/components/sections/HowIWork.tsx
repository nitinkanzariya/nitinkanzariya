import { Check } from "lucide-react";
import { content } from "@/lib/content";
import { MarginNote, Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { AskButton } from "@/components/ask/AskButton";

export function HowIWork() {
  const { howIWork } = content;

  return (
    <Section
      id="how-i-work"
      index="03"
      label={howIWork.sectionTitle}
      title={howIWork.headline}
      intro={howIWork.intro}
      margin={<MarginNote>{"// understand → design → build\n// → harden → ship → iterate"}</MarginNote>}
    >
      <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {howIWork.steps.map((s, i) => (
          <Reveal as="li" key={s.n} delay={i * 0.04} className="flex flex-col bg-bg p-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-sm text-accent">{s.n}</span>
              <h3 className="text-lg">{s.title}</h3>
            </div>
            <p className="mt-3 flex-1 text-sm text-fg">{s.body}</p>
            <p className="mt-4 border-l-2 border-accent-line pl-3 font-mono text-[0.72rem] leading-relaxed text-muted">
              {s.evidence}
            </p>
          </Reveal>
        ))}
      </ol>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <ul className="grid gap-4 sm:grid-cols-2">
          {howIWork.principles.map((p) => (
            <li key={p.title} className="flex gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent-soft text-accent">
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>
                <span className="block font-medium text-strong">{p.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{p.body}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="card flex flex-col justify-between gap-4 p-5">
          <p className="text-sm text-fg">
            Want specifics? Ask how I&apos;d approach <span className="hl">your</span> feature, or how a past
            project handled security, scale or AI safety.
          </p>
          <AskButton question="How does Nitin approach building a new feature end to end?" className="btn self-start">
            Ask about my process
          </AskButton>
        </div>
      </div>
    </Section>
  );
}
