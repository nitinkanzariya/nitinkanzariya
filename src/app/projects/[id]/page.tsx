import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { Github } from "@/components/ui/BrandIcons";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { getProject, getProjects, site } from "@/lib/content";
import { getDiagram } from "@/data/diagrams";
import { ArchitectureDiagram } from "@/components/diagrams/ArchitectureDiagram";
import { ProjectCover } from "@/components/projects/ProjectCover";
import { TechList } from "@/components/ui/TechChip";
import { AskButton } from "@/components/ask/AskButton";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  if (!project) return { title: "Project not found" };
  const description =
    project.description.length > 160 ? `${project.description.slice(0, 157)}…` : project.description;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${id}` },
    openGraph: {
      title: `${project.title} · Nitin Kanzariya`,
      description,
      url: `${site.url}/projects/${id}`,
      type: "article",
    },
  };
}

function Block({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 border-t border-line py-10 md:grid-cols-[160px_minmax(0,1fr)]">
      <p className="label md:pt-1.5">{label}</p>
      <div className="min-w-0">
        <h2 className="text-2xl">{title}</h2>
        <div className="mt-5">{children}</div>
      </div>
    </section>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();

  const all = getProjects();
  const idx = all.findIndex((p) => p.id === id);
  const next = all[(idx + 1) % all.length];
  const cs = project.caseStudy;
  const diagram = getDiagram(cs?.architectureId);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: site.url },
          { name: "Projects", url: `${site.url}/projects` },
          { name: project.title, url: `${site.url}/projects/${id}` },
        ]}
      />
      <article className="container-page pt-28 pb-20 md:pt-32">
        <Link href="/projects" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-strong">
          <ArrowLeft className="h-3.5 w-3.5" /> ~/work
        </Link>

        <header className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <p className="label">
              {cs ? "case study" : "project"} · {project.category.join(" · ").toLowerCase()} · {project.period.toLowerCase()}
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl">{project.title}</h1>
            <p className="mt-4 text-lg text-muted">{project.subtitle}</p>
            {project.confidential ? (
              <p className="mt-5 inline-flex items-start gap-2 rounded-lg border border-line bg-elev px-3 py-2 text-xs text-muted">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Built under NDA. The company, its customers and internal details are left out, and no screenshots
                are shown. Everything described here is my own work unless it&apos;s marked as platform context.
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              {project.websiteLink ? (
                <a href={project.websiteLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <ExternalLink className="h-4 w-4" /> Live site
                </a>
              ) : null}
              {project.githubLink ? (
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="btn">
                  <Github className="h-4 w-4" /> Source
                </a>
              ) : null}
              <AskButton question={`Tell me more about Nitin's work on "${project.title}".`} className="btn">
                Ask about this project
              </AskButton>
            </div>
          </div>
          <div className="card overflow-hidden">
            <ProjectCover project={project} className="aspect-[16/9]" />
          </div>
        </header>

        {cs ? (
          <dl className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
            {[
              { k: "my role", v: cs.role },
              { k: "team", v: cs.team },
              { k: "period", v: project.period },
            ].map((x) => (
              <div key={x.k} className="bg-bg p-4">
                <dt className="label">{x.k}</dt>
                <dd className="mt-1 text-sm text-strong">{x.v}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="mt-12">
          <Block label="01 · overview" title={cs ? "Context" : "Overview"}>
            <div className="prose-notes max-w-3xl text-fg">
              {cs ? <p>{cs.context}</p> : null}
              <p className={cs ? "text-muted" : ""}>{project.description}</p>
            </div>
          </Block>

          {diagram ? (
            <Block label="02 · architecture" title="How it fits together">
              <ArchitectureDiagram diagram={diagram} />
            </Block>
          ) : null}

          {cs ? (
            <Block label="03 · contributions" title="What I built">
              <div className="grid gap-4 sm:grid-cols-2">
                {cs.contributions.map((c) => (
                  <div key={c.title} className="card p-5">
                    <h3 className="text-base">{c.title}</h3>
                    <p className="mt-2 text-sm text-muted">{c.body}</p>
                  </div>
                ))}
              </div>
            </Block>
          ) : null}

          {cs?.challenges.length ? (
            <Block label="04 · problems" title="Hard problems & how I solved them">
              <ol className="space-y-5">
                {cs.challenges.map((ch, i) => (
                  <li key={ch.title} className="card overflow-hidden">
                    <div className="flex items-baseline gap-3 border-b border-line px-5 py-3">
                      <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="text-base">{ch.title}</h3>
                    </div>
                    <dl className="grid gap-px bg-line md:grid-cols-3">
                      {[
                        { k: "problem", v: ch.problem },
                        { k: "approach", v: ch.approach },
                        { k: "result", v: ch.result },
                      ].map((x) => (
                        <div key={x.k} className="bg-elev p-5">
                          <dt className={`label ${x.k === "result" ? "text-accent" : ""}`}>{x.k}</dt>
                          <dd className="mt-2 text-sm text-fg">{x.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
              </ol>
            </Block>
          ) : null}

          <Block label={cs ? "05 · details" : "02 · features"} title={cs ? "Full change log" : "Key features"}>
            <ul className="max-w-3xl space-y-2.5">
              {project.features.map((f) => (
                <li key={f} className="flex gap-3 text-[0.95rem] text-fg">
                  <span className="mt-0.5 font-mono text-xs text-accent">→</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </Block>

          {cs?.platformContext.length ? (
            <Block label="06 · context" title="Platform context (team-wide)">
              <p className="mb-4 max-w-2xl text-sm text-muted">
                These are things the wider team built. They shaped my work, but I&apos;m not claiming them as mine.
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {cs.platformContext.map((x) => (
                  <li key={x} className="rounded-lg border border-dashed border-line-strong px-3 py-2 text-sm text-muted">
                    {x}
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          <Block label="stack" title="Tech used">
            <TechList items={project.tags} />
            {project.libraries.length ? (
              <>
                <p className="label mt-5 mb-2">libraries & services</p>
                <TechList items={project.libraries} />
              </>
            ) : null}
          </Block>
        </div>

        {next && next.id !== project.id ? (
          <Link
            href={`/projects/${next.id}`}
            className="group card card-hover mt-6 flex items-center justify-between gap-4 p-5"
          >
            <span>
              <span className="label">next project</span>
              <span className="mt-1 block text-lg font-medium text-strong">{next.title}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
          </Link>
        ) : null}
      </article>
    </>
  );
}
