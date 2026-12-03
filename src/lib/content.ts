import raw from "@/data/content.json";

export type Category = "AI" | "SaaS" | "Real-time" | "Web" | "Mobile";

export interface Challenge {
  title: string;
  problem: string;
  approach: string;
  result: string;
}

export interface CaseStudy {
  role: string;
  team: string;
  context: string;
  contributions: { title: string; body: string }[];
  challenges: Challenge[];
  architectureId: string;
  platformContext: string[];
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  category: Category[];
  featured: boolean;
  confidential: boolean;
  highlights: string[];
  description: string;
  features: string[];
  tags: string[];
  libraries: string[];
  websiteLink: string;
  githubLink: string;
  caseStudy?: CaseStudy;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  current: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
  libraries: string[];
}

export interface SiteContent {
  site: {
    name: string;
    role: string;
    url: string;
    email: string;
    phone: string;
    location: string;
    timezone: string;
    github: string;
    linkedin: string;
    resume: string;
    availability: string;
  };
  hero: {
    eyebrow: string;
    headline: { pre: string; em: string; post: string };
    intro: string;
    terminal: { cmd: string; out: string }[];
    facts: { label: string; value: string }[];
    image: { src: string; alt: string; caption: string };
  };
  about: { paragraphs: string[]; strengths: string[] };
  stats: { value: string; label: string }[];
  now: {
    sectionTitle: string;
    headline: string;
    updated: string;
    role: {
      title: string;
      company: string;
      period: string;
      location: string;
      summary: string;
    };
    metrics: { value: string; label: string }[];
    stack: string[];
    shipping: { date: string; title: string; detail: string }[];
    caseStudies: string[];
  };
  howIWork: {
    sectionTitle: string;
    headline: string;
    intro: string;
    steps: { n: string; title: string; body: string; evidence: string }[];
    principles: { title: string; body: string }[];
  };
  skills: {
    sectionTitle: string;
    headline: string;
    description: string;
    categories: { title: string; items: string[] }[];
    otherSkills: string[];
  };
  projects: {
    sectionTitle: string;
    headline: string;
    description: string;
    categories: Category[];
    items: Project[];
  };
  experience: {
    sectionTitle: string;
    headline: string;
    description: string;
    items: ExperienceItem[];
    education: {
      institution: string;
      degree: string;
      period: string;
      location: string;
    }[];
    certifications: { title: string; issuer: string; link: string }[];
  };
  contact: {
    sectionTitle: string;
    headline: string;
    description: string;
    socialLinks: { platform: string; url: string; icon: string }[];
    form: Record<string, string>;
  };
  navbar: { links: { text: string; link: string }[] };
}

export const content = raw as unknown as SiteContent;
export const site = content.site;

export function getProjects(): Project[] {
  return content.projects.items;
}

export function getProject(id: string): Project | undefined {
  return content.projects.items.find((p) => p.id === id);
}

export function getFeaturedProjects(): Project[] {
  return content.projects.items.filter((p) => p.featured);
}

export function getCategories(): Category[] {
  return content.projects.categories;
}

const norm = (s: string) => s.trim().toLowerCase();

/** Every technology mentioned on the site (projects, libraries, roles, toolbox). */
export function getAllTech(): string[] {
  const seen = new Map<string, string>();
  const add = (t: string) => {
    const k = norm(t);
    if (!seen.has(k)) seen.set(k, t);
  };
  for (const p of content.projects.items) {
    p.tags.forEach(add);
    p.libraries.forEach(add);
  }
  for (const e of content.experience.items) {
    e.technologies.forEach(add);
    e.libraries.forEach(add);
  }
  for (const c of content.skills.categories) c.items.forEach(add);
  content.skills.otherSkills.forEach(add);
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

export function projectsUsing(tech: string): Project[] {
  const k = norm(tech);
  return content.projects.items.filter(
    (p) => p.tags.some((t) => norm(t) === k) || p.libraries.some((l) => norm(l) === k),
  );
}

export function rolesUsing(tech: string): ExperienceItem[] {
  const k = norm(tech);
  return content.experience.items.filter(
    (e) =>
      e.technologies.some((t) => norm(t) === k) || e.libraries.some((l) => norm(l) === k),
  );
}

/** How many projects + roles on the site use a technology. */
export function techUsage(tech: string): number {
  return projectsUsing(tech).length + rolesUsing(tech).length;
}

export function techHref(tech: string): string {
  return `/tech/${encodeURIComponent(tech)}`;
}
