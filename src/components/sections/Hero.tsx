import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { content } from "@/lib/content";
import { AskButton } from "@/components/ask/AskButton";
import { ResumeModal } from "@/components/ui/ResumeModal";
import { Reveal } from "@/components/ui/Reveal";

export function Hero() {
  const { hero, site } = content;

  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="container-page">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div>
            <Reveal>
              <p className="label">
                <span className="text-accent">§00</span> · hello, i&apos;m
              </p>
              <h1 className="mt-4 text-5xl sm:text-6xl md:text-7xl">{site.name}</h1>
              <p className="mt-5 text-2xl leading-snug text-fg sm:text-3xl">
                {hero.headline.pre}{" "}
                <span className="serif-em text-strong">{hero.headline.em}</span>,{" "}
                {hero.headline.post}
              </p>
              <p className="mt-6 max-w-2xl text-base text-muted sm:text-lg">{hero.intro}</p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <AskButton className="btn btn-primary">Ask me anything</AskButton>
                <Link href="/#work" className="btn">
                  View work <ArrowDownRight className="h-4 w-4" />
                </Link>
                <ResumeModal resumeLink={site.resume}>
                  <button type="button" className="btn border-transparent text-muted hover:text-strong">
                    Resume
                  </button>
                </ResumeModal>
              </div>
              <p className="mt-4 font-mono text-xs text-faint">
                tip: press <span className="kbd">⌘K</span> /{" "}
                <span className="kbd">Ctrl K</span> to jump anywhere
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
                {hero.facts.map((f) => (
                  <div key={f.label} className="bg-bg p-4">
                    <dt className="label">{f.label}</dt>
                    <dd className="mt-1 text-sm text-strong">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="mx-auto w-full max-w-sm lg:max-w-none">
            <figure>
              <div className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-elev">
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 400px, 90vw"
                  className="object-cover grayscale contrast-[1.08] transition duration-500 group-hover:grayscale-0"
                />
                <div className="pointer-events-none absolute inset-0 bg-accent mix-blend-multiply opacity-[0.12] transition-opacity duration-500 group-hover:opacity-0" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-bg/80 px-2.5 py-1 font-mono text-[0.68rem] text-strong backdrop-blur">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-ok" /> available
                </span>
              </div>
              <figcaption className="mt-2 font-mono text-[0.7rem] text-faint">
                {hero.image.caption}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <Reveal delay={0.18}>
          <div className="terminal mt-14 overflow-hidden" role="img" aria-label="Terminal summary">
            <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
              <span className="ml-3 text-[0.7rem] text-faint">~/nitin · zsh</span>
            </div>
            <div className="space-y-3 overflow-x-auto px-4 py-4 sm:px-5">
              {hero.terminal.map((line, i) => (
                <div key={line.cmd}>
                  <p className="whitespace-nowrap text-fg">
                    <span className="text-accent">❯</span> {line.cmd}
                  </p>
                  <p
                    className={`whitespace-nowrap text-muted ${
                      i === hero.terminal.length - 1 ? "caret" : ""
                    }`}
                  >
                    {line.out}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
