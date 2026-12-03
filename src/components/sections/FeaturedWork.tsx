import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { content, getFeaturedProjects, type Project } from "@/lib/content";
import { MarginNote, Section } from "@/components/ui/Section";
import { ProjectCover } from "@/components/projects/ProjectCover";
import { TechList } from "@/components/ui/TechChip";
import { Reveal } from "@/components/ui/Reveal";

function FeatureCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  const href = `/projects/${project.id}`;
  return (
    <article
      className={`group card card-hover overflow-hidden ${
        wide ? "grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : "flex flex-col"
      }`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={wide ? "block border-b border-line md:border-r md:border-b-0" : "block border-b border-line"}
      >
        <ProjectCover project={project} className={wide ? "aspect-[16/9] h-full md:aspect-auto" : "aspect-[16/9]"} />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="label">{project.period.toLowerCase()}</p>
        <h3 className="mt-2 text-xl sm:text-2xl">
          <Link href={href} className="hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted">{project.subtitle}</p>
        <ul className="mt-4 space-y-1.5">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2 text-sm text-fg">
              <span className="font-mono text-accent">→</span>
              {h}
            </li>
          ))}
        </ul>
        <TechList items={project.tags} max={5} className="mt-5" />
        <div className="mt-auto pt-5">
          <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-medium text-strong hover:text-accent">
            Read case study <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FeaturedWork() {
  const featured = getFeaturedProjects();
  const [a, b, ...rest] = featured;

  return (
    <Section
      id="work"
      index="02"
      label={content.projects.sectionTitle}
      title={content.projects.headline}
      intro={content.projects.description}
      margin={<MarginNote>{"// diagrams highlight\n// the parts i built"}</MarginNote>}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {a ? (
          <Reveal className="h-full">
            <FeatureCard project={a} />
          </Reveal>
        ) : null}
        {b ? (
          <Reveal delay={0.06} className="h-full">
            <FeatureCard project={b} />
          </Reveal>
        ) : null}
        {rest.map((p) => (
          <Reveal key={p.id} className="md:col-span-2">
            <FeatureCard project={p} wide />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
