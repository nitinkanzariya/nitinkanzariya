import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectsPageClient from "./ProjectsPageClient";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { content, getAllTech, getCategories, getProjects, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Case studies and projects by Nitin Kanzariya: an enterprise CRM AI workspace, a multi-tenant Payload platform with an MCP layer, the Aegis AI support SaaS, RAG chatbots, real-time systems and more.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects · Nitin Kanzariya",
    description: "Case studies and projects: AI platforms, multi-tenant SaaS, real-time systems and mobile apps.",
    url: `${site.url}/projects`,
  },
};

export default function ProjectsPage() {
  const projects = getProjects();
  // Only offer tech filters that at least one project uses.
  const techs = getAllTech().filter((t) =>
    projects.some((p) => [...p.tags, ...p.libraries].some((x) => x.toLowerCase() === t.toLowerCase())),
  );

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: site.url },
          { name: "Projects", url: `${site.url}/projects` },
        ]}
      />
      <div className="container-page pt-28 pb-20 md:pt-36">
        <p className="label">
          <span className="text-accent">§</span> · ~/work
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl">All projects</h1>
        <p className="mt-4 max-w-2xl text-muted">{content.projects.description}</p>
        <Suspense fallback={<div className="mt-10 h-40" />}>
          <ProjectsPageClient projects={projects} categories={getCategories()} techs={techs} />
        </Suspense>
      </div>
    </>
  );
}
