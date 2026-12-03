import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { getAllTech, projectsUsing, rolesUsing, site } from "@/lib/content";
import { ProjectCard } from "@/components/projects/ProjectCard";

type Props = { params: Promise<{ tech: string }> };

export function generateStaticParams() {
  return getAllTech().map((tech) => ({ tech: encodeURIComponent(tech) }));
}

function resolve(param: string): string | undefined {
  let decoded = param;
  try {
    decoded = decodeURIComponent(param);
  } catch {
    /* keep raw */
  }
  return getAllTech().find((t) => t.toLowerCase() === decoded.toLowerCase());
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tech } = await params;
  const name = resolve(tech);
  if (!name) return { title: "Not found" };
  return {
    title: `${name}: projects & experience`,
    description: `Where Nitin Kanzariya has used ${name}: production projects, case studies and professional roles.`,
    alternates: { canonical: `/tech/${encodeURIComponent(name)}` },
    openGraph: {
      title: `${name}: projects & experience · Nitin Kanzariya`,
      url: `${site.url}/tech/${encodeURIComponent(name)}`,
    },
  };
}

export default async function TechPage({ params }: Props) {
  const { tech } = await params;
  const name = resolve(tech);
  if (!name) notFound();

  const projects = projectsUsing(name);
  const roles = rolesUsing(name);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: site.url },
          { name, url: `${site.url}/tech/${encodeURIComponent(name)}` },
        ]}
      />
      <div className="container-page pt-28 pb-20 md:pt-36">
        <Link href="/#toolbox" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-strong">
          <ArrowLeft className="h-3.5 w-3.5" /> ~/toolbox
        </Link>
        <p className="label mt-6">#{name.toLowerCase().replace(/\s+/g, "-")}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">
          {name}
        </h1>
        <p className="mt-4 max-w-2xl text-muted">
          Used in {projects.length} project{projects.length === 1 ? "" : "s"} and {roles.length} role
          {roles.length === 1 ? "" : "s"} on this site.
        </p>

        {roles.length ? (
          <section className="mt-12">
            <h2 className="label mb-4">roles</h2>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {roles.map((r) => (
                <li key={`${r.company}-${r.role}`} className="grid gap-1 p-5 sm:grid-cols-[170px_1fr] sm:gap-6">
                  <span className="font-mono text-xs text-muted">{r.period.toLowerCase()}</span>
                  <div>
                    <p className="font-medium text-strong">{r.role}</p>
                    <p className="text-sm text-muted">{r.company}</p>
                    <p className="mt-2 text-sm text-fg">{r.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {projects.length ? (
          <section className="mt-12">
            <h2 className="label mb-4">projects</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </section>
        ) : null}

        {!roles.length && !projects.length ? (
          <div className="card mt-12 p-8 text-sm text-muted">
            A tool I&apos;m comfortable with that isn&apos;t tied to a specific project listed here yet.{" "}
            <Link href="/projects" className="link">
              Browse all projects
            </Link>
            .
          </div>
        ) : null}
      </div>
    </>
  );
}
