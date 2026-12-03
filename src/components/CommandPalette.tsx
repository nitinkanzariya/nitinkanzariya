"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Briefcase,
  Copy,
  FileText,
  FolderGit2,
  Hash,
  Mail,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { useUI } from "@/components/providers/UIProvider";
import { content, getAllTech, getProjects, site, techHref } from "@/lib/content";

const sections = [
  ...content.navbar.links.map((l) => ({ label: l.text, href: l.link })),
  { label: "All projects", href: "/projects" },
  { label: "Experience page", href: "/experience" },
];
const projects = getProjects();
const techs = getAllTech();

const ASK_SUGGESTIONS = [
  "What is Nitin working on right now?",
  "How does he keep AI agents safe with tenant data?",
  "Has he built RAG systems in production?",
];

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, openAsk } = useUI();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!paletteOpen) {
      setSearch("");
      setCopied(false);
    }
  }, [paletteOpen]);

  const run = (fn: () => void) => {
    setPaletteOpen(false);
    fn();
  };
  const go = (href: string) => run(() => router.push(href));

  return (
    <Command.Dialog
      open={paletteOpen}
      onOpenChange={setPaletteOpen}
      label="Command palette"
      loop
      contentClassName="card overflow-hidden !bg-elev"
    >
      {/* Radix requires a title/description for screen readers; visually hidden. */}
      <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
      <DialogPrimitive.Description className="sr-only">
        Search pages, projects and technologies, run actions, or ask the AI assistant a question.
      </DialogPrimitive.Description>
      <div className="flex items-center border-b border-line pr-3">
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Search pages, projects, tech… or ask a question"
        />
        <span className="kbd shrink-0">esc</span>
      </div>
      <Command.List>
        <Command.Empty>No matches. Press enter on “Ask AI” to ask instead.</Command.Empty>

        {search.trim().length > 1 ? (
          <Command.Group heading="ask ai" forceMount>
            <Command.Item
              value={`__ask__ ${search}`}
              forceMount
              onSelect={() => run(() => openAsk(search))}
            >
              <Sparkles />
              <span className="truncate">
                Ask AI: <span className="text-strong">“{search.trim()}”</span>
              </span>
            </Command.Item>
          </Command.Group>
        ) : (
          <Command.Group heading="ask ai">
            {ASK_SUGGESTIONS.map((q) => (
              <Command.Item key={q} value={`ask ${q}`} onSelect={() => run(() => openAsk(q))}>
                <Sparkles />
                <span className="truncate">{q}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="navigate">
          {sections.map((s) => (
            <Command.Item key={s.href} value={`go ${s.label}`} onSelect={() => go(s.href)}>
              <ArrowRight />
              {s.label}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="projects">
          {projects.map((p) => (
            <Command.Item
              key={p.id}
              value={`project ${p.title} ${p.tags.join(" ")}`}
              onSelect={() => go(`/projects/${p.id}`)}
            >
              {p.caseStudy ? <Briefcase /> : <FolderGit2 />}
              <span className="truncate">{p.title}</span>
              <span className="ml-auto hidden shrink-0 font-mono text-[0.68rem] text-faint sm:inline">
                {p.category[0]?.toLowerCase()}
              </span>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="actions">
          <Command.Item
            value="toggle theme dark light"
            onSelect={() => run(() => setTheme(resolvedTheme === "light" ? "dark" : "light"))}
          >
            {resolvedTheme === "light" ? <Moon /> : <Sun />}
            Switch to {resolvedTheme === "light" ? "ink (dark)" : "paper (light)"} theme
          </Command.Item>
          <Command.Item
            value="copy email address"
            onSelect={() => {
              const openMail = () => run(() => (window.location.href = `mailto:${site.email}`));
              // navigator.clipboard is undefined on non-HTTPS pages and some browsers.
              if (!navigator.clipboard) return openMail();
              navigator.clipboard.writeText(site.email).then(() => {
                setCopied(true);
                window.setTimeout(() => setPaletteOpen(false), 700);
              }, openMail);
            }}
          >
            {copied ? <Mail /> : <Copy />}
            {copied ? "Copied!" : `Copy email (${site.email})`}
          </Command.Item>
          <Command.Item value="open resume pdf cv" onSelect={() => run(() => window.open(site.resume, "_blank", "noopener"))}>
            <FileText />
            Open resume (PDF)
          </Command.Item>
          <Command.Item value="github profile" onSelect={() => run(() => window.open(site.github, "_blank", "noopener"))}>
            <Github />
            GitHub
          </Command.Item>
          <Command.Item value="linkedin profile" onSelect={() => run(() => window.open(site.linkedin, "_blank", "noopener"))}>
            <Linkedin />
            LinkedIn
          </Command.Item>
          <Command.Item value="contact send message hire" onSelect={() => go("/#contact")}>
            <Mail />
            Send a message
          </Command.Item>
        </Command.Group>

        <Command.Group heading="technologies">
          {techs.map((t) => (
            <Command.Item key={t} value={`tech ${t}`} onSelect={() => go(techHref(t))}>
              <Hash />
              {t}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
      <div className="flex items-center justify-between border-t border-line px-3 py-2 font-mono text-[0.66rem] text-faint">
        <span>
          <span className="kbd">↑</span> <span className="kbd">↓</span> navigate · <span className="kbd">↵</span> select
        </span>
        <span>{projects.length} projects · {techs.length} technologies</span>
      </div>
    </Command.Dialog>
  );
}
