import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategories, getProjects } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";

export function MoreProjects() {
  const others = getProjects().filter((p) => !p.featured);
  const categories = getCategories();

  return (
    <Section
      id="projects"
      index="04"
      label="more projects"
      title="Earlier & side projects"
      intro="RAG chatbots, real-time monitoring, healthcare apps and more. Each one taught me another part of the stack."
    >
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="label mr-1">filter:</span>
        {categories.map((c) => (
          <Link key={c} href={`/projects?cat=${encodeURIComponent(c)}`} className="chip">
            {c}
          </Link>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {others.slice(0, 6).map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 0.05} className="h-full">
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
      <Link href="/projects" className="btn mt-8">
        Browse all {getProjects().length} projects <ArrowRight className="h-4 w-4" />
      </Link>
    </Section>
  );
}
