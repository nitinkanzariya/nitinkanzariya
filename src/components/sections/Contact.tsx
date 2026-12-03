import { Mail, MapPin, Phone } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { content } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "./ContactForm";
import { AskButton } from "@/components/ask/AskButton";

export function Contact() {
  const { contact, site } = content;
  const rows = [
    { icon: Mail, label: "email", value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: "phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { icon: MapPin, label: "based in", value: site.location, href: undefined },
  ];

  return (
    <Section
      id="contact"
      index="07"
      label={contact.sectionTitle}
      title={
        <>
          Let&apos;s <span className="serif-em">build</span> something
        </>
      }
      intro={contact.description}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="space-y-6">
          <div className="card p-5">
            <p className="inline-flex items-center gap-2 text-sm text-strong">
              <span className="pulse-dot h-2 w-2 rounded-full bg-ok" />
              {site.availability}
            </p>
            <dl className="mt-5 space-y-3">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center gap-3">
                  <r.icon className="h-4 w-4 shrink-0 text-muted" />
                  <dt className="sr-only">{r.label}</dt>
                  <dd className="min-w-0 truncate text-sm">
                    {r.href ? (
                      <a href={r.href} className="link">
                        {r.value}
                      </a>
                    ) : (
                      <span className="text-fg">{r.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex gap-2">
              {contact.socialLinks.map((s) => (
                <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className="chip">
                  {s.icon === "github" ? <Github className="h-3.5 w-3.5" /> : <Linkedin className="h-3.5 w-3.5" />}
                  {s.platform.toLowerCase()}
                </a>
              ))}
            </div>
          </div>
          <div className="terminal p-4">
            <p className="text-faint">{"// not ready to write? ask the assistant first"}</p>
            <AskButton
              question="Is Nitin available, and what kind of roles or projects is he looking for?"
              className="mt-2 inline-flex items-center gap-2 text-fg hover:text-accent"
            >
              ask: &quot;is nitin available?&quot;
            </AskButton>
          </div>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}
