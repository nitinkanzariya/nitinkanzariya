import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { content, site } from "@/lib/content";
import { TimelineItem } from "@/components/sections/ExperienceTimeline";
import { ResumeModal } from "@/components/ui/ResumeModal";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Nitin Kanzariya's experience: full-stack developer on enterprise SaaS and AI platforms. 2+ years building multi-tenant SaaS, AI features and real-time systems.",
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "Experience · Nitin Kanzariya",
    description: "2+ years building multi-tenant SaaS, AI features and real-time systems.",
    url: `${site.url}/experience`,
  },
};

export default function ExperiencePage() {
  const { experience, about } = content;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: site.url },
          { name: "Experience", url: `${site.url}/experience` },
        ]}
      />
      <div className="container-page pt-28 pb-20 md:pt-36">
        <Link href="/" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-strong">
          <ArrowLeft className="h-3.5 w-3.5" /> ~/
        </Link>
        <p className="label mt-6">
          <span className="text-accent">§</span> · experience
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Experience</h1>
        <div className="prose-notes mt-5 max-w-3xl text-fg">
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <div className="mt-6">
          <ResumeModal resumeLink={site.resume}>
            <button type="button" className="btn">
              View resume
            </button>
          </ResumeModal>
        </div>

        <ol className="mt-14">
          {experience.items.map((item) => (
            <TimelineItem key={`${item.company}-${item.role}`} item={item} initiallyOpen maxAchievements={99} />
          ))}
        </ol>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <p className="label mb-3">education</p>
            <ul className="space-y-3">
              {experience.education.map((e) => (
                <li key={e.degree}>
                  <p className="text-sm font-medium text-strong">{e.degree}</p>
                  <p className="text-xs text-muted">
                    {e.institution} · {e.location} · {e.period}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <p className="label mb-3">certifications</p>
            <ul className="space-y-3">
              {experience.certifications.map((c) => (
                <li key={c.title}>
                  <a href={c.link} target="_blank" rel="noopener noreferrer" className="link text-sm font-medium">
                    {c.title}
                  </a>
                  <p className="text-xs text-muted">{c.issuer}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
