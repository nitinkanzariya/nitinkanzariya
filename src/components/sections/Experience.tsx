import Link from "next/link";
import { ArrowRight, Award, GraduationCap } from "lucide-react";
import { content } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { TimelineItem } from "./ExperienceTimeline";
import { ResumeModal } from "@/components/ui/ResumeModal";

export function Experience() {
  const { experience, site } = content;

  return (
    <Section
      id="experience"
      index="06"
      label={experience.sectionTitle}
      title={experience.headline}
      intro={experience.description}
    >
      <ol>
        {experience.items.map((item, i) => (
          <TimelineItem key={`${item.company}-${item.role}`} item={item} maxAchievements={i === 0 ? 4 : 2} />
        ))}
      </ol>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <p className="label mb-3 inline-flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5" /> education
          </p>
          <ul className="space-y-3">
            {experience.education.map((e) => (
              <li key={e.degree}>
                <p className="text-sm font-medium text-strong">{e.degree}</p>
                <p className="text-xs text-muted">
                  {e.institution} · {e.period}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <p className="label mb-3 inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5" /> certifications
          </p>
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

      <div className="mt-8 flex flex-wrap gap-3">
        <ResumeModal resumeLink={site.resume}>
          <button type="button" className="btn">
            View resume
          </button>
        </ResumeModal>
        <Link href="/experience" className="btn border-transparent text-muted hover:text-strong">
          Full experience page <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
}
