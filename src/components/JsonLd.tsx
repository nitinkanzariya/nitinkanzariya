import { content, site } from "@/lib/content";

function Script({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here; escape "<" to prevent </script> breakouts.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function JsonLd() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    image: `${site.url}/profile_photo.JPG`,
    jobTitle: site.role,
    description: content.hero.intro,
    email: `mailto:${site.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ahmedabad",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    sameAs: [site.github, site.linkedin],
    knowsAbout: [
      "Full Stack Development",
      "AI Platform Engineering",
      "Model Context Protocol (MCP)",
      "Payload CMS",
      "Multi-tenant SaaS",
      "Retrieval-Augmented Generation",
      "LangGraph",
      "vLLM",
      "React",
      "Next.js",
      "Node.js",
      "TypeScript",
      "Python",
      "FastAPI",
      "MongoDB",
      "PostgreSQL",
      "Docker",
    ],
    alumniOf: content.experience.education.map((e) => ({
      "@type": "CollegeOrUniversity",
      name: e.institution,
    })),
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    author: { "@type": "Person", name: site.name },
  };

  return (
    <>
      <Script data={person} />
      <Script data={website} />
    </>
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      }}
    />
  );
}
