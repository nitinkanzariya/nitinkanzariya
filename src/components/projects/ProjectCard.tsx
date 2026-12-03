import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Github } from "@/components/ui/BrandIcons";
import type { Project } from "@/lib/content";
import { ProjectCover } from "./ProjectCover";
import { TechList } from "@/components/ui/TechChip";

export function ProjectCard({ project }: { project: Project }) {
  const href = `/projects/${project.id}`;
  return (
    <article className="group card card-hover flex h-full flex-col overflow-hidden">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block border-b border-line">
        <ProjectCover project={project} className="aspect-[16/9]" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="label">
            {project.category.join(" · ").toLowerCase()} · {project.period.toLowerCase()}
          </p>
          {project.githubLink ? (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-strong"
              aria-label={`${project.title} source on GitHub`}
            >
              <Github className="h-4 w-4" />
            </a>
          ) : null}
        </div>
        <h3 className="mt-2 text-lg">
          <Link href={href} className="hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex-1 text-sm text-muted">{project.subtitle}</p>
        <TechList items={project.tags} max={4} className="mt-4" />
        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors group-hover:text-accent"
        >
          {project.caseStudy ? "read case study" : "view details"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
