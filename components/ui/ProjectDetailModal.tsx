"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CASE_STUDIES } from "@/data/caseStudies";
import { PROJECTS_DATA, type Project } from "@/data/projects";

type ProjectDetailModalProps = {
  /** null closes the dialog */
  project: Project | null;
  onSelect: (project: Project) => void;
  onClose: () => void;
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "architecture", label: "Architecture" },
  { id: "features", label: "Features" },
  { id: "decisions", label: "Decisions" },
  { id: "results", label: "Results" },
  { id: "screens", label: "Screens" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const domId = (id: SectionId) => `case-study-${id}`;

const ICON_BUTTON =
  "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-body transition-colors hover:border-violet-400/50 hover:text-white";
const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-5 text-base font-medium text-white transition-colors hover:border-violet-400 hover:bg-violet-500/15";

function Section({ id, title, children }: { id: SectionId; title: string; children: ReactNode }) {
  return (
    <section id={domId(id)} data-section={id} aria-labelledby={`${domId(id)}-title`} className="scroll-mt-6 border-t border-line pt-8">
      <h3 id={`${domId(id)}-title`} className="mb-5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
    </svg>
  );
}

export default function ProjectDetailModal({ project, onSelect, onClose }: ProjectDetailModalProps) {
  // The last project stays in place while the dialog animates out
  const [shown, setShown] = useState(project);
  const [active, setActive] = useState<SectionId>("overview");
  if (project && project !== shown) {
    setShown(project);
    setActive("overview");
  }

  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const isOpen = project !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    dialog.showModal();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
      dialog.close(); // Also returns focus to the button that opened it
    };
  }, [isOpen]);

  // Every project starts from the top, with its title announced
  useEffect(() => {
    if (!project) return;
    scrollerRef.current?.scrollTo({ top: 0, behavior: "instant" });
    titleRef.current?.focus({ preventScroll: true });
  }, [project]);

  // Highlights the section being read
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !isOpen) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.section as SectionId);
        }
      },
      { root: scroller, rootMargin: "-12% 0px -88% 0px" },
    );
    scroller.querySelectorAll("[data-section]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isOpen, shown]);

  // On phones the section list scrolls sideways; keep the current one in view
  useEffect(() => {
    const nav = navRef.current;
    const button = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && button) nav.scrollTo({ left: button.offsetLeft - nav.clientWidth / 2 + button.offsetWidth / 2 });
  }, [active]);

  if (!shown) return null;

  const study = CASE_STUDIES[shown.id];
  const position = PROJECTS_DATA.indexOf(shown);
  const step = (offset: number) => PROJECTS_DATA[(position + offset + PROJECTS_DATA.length) % PROJECTS_DATA.length];
  const [lead, ...otherShots] = study.shots;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // Lets the wheel scroll this dialog instead of the smooth-scrolled page
      data-lenis-prevent="true"
      className="case-study m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-surface font-sans text-body sm:h-[92dvh] sm:w-[94vw] sm:max-w-6xl sm:rounded-2xl sm:border sm:border-line-strong"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-6">
          <p className="mr-auto min-w-0 truncate text-sm text-muted">
            <span className="sr-only">Case study </span>
            {position + 1} of {PROJECTS_DATA.length}
            <span className="ml-3 hidden text-body sm:inline">{shown.title}</span>
          </p>
          <button type="button" className={ICON_BUTTON} onClick={() => onSelect(step(-1))} aria-label={`Previous: ${step(-1).title}`}>
            <Icon path="M15 6l-6 6 6 6" />
          </button>
          <button type="button" className={ICON_BUTTON} onClick={() => onSelect(step(1))} aria-label={`Next: ${step(1).title}`}>
            <Icon path="M9 6l6 6-6 6" />
          </button>
          <button type="button" className={`${ICON_BUTTON} ml-2`} onClick={onClose} aria-label="Close case study">
            <Icon path="M6 18L18 6M6 6l12 12" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <nav
            ref={navRef}
            aria-label="Case study sections"
            className="case-study__nav relative flex shrink-0 gap-1 overflow-x-auto border-b border-line px-3 lg:w-52 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:px-4 lg:py-8"
          >
            {SECTIONS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-current={active === id ? "true" : undefined}
                onClick={() => document.getElementById(domId(id))?.scrollIntoView()}
                className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 text-left text-sm transition-colors lg:border-b-0 lg:border-l-2 ${
                  active === id ? "border-gold-300 text-white" : "border-transparent text-muted hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div
            ref={scrollerRef}
            tabIndex={0}
            role="region"
            aria-label="Case study content"
            className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain scroll-smooth focus-visible:outline-offset-[-3px]"
          >
            <div key={shown.id} className="animate-fadeIn space-y-12 px-4 py-6 sm:px-8 sm:py-8">
              <section id={domId("overview")} data-section="overview" aria-labelledby="case-study-title" className="scroll-mt-6">
                <p className="mb-3 text-sm text-muted">
                  <span className="text-gold-300">{shown.status}</span>
                  <span aria-hidden="true" className="mx-2">
                    /
                  </span>
                  {shown.origin}
                </p>
                <h2
                  ref={titleRef}
                  id="case-study-title"
                  tabIndex={-1}
                  className="mb-6 text-balance text-3xl font-semibold tracking-tight text-white outline-none sm:text-5xl"
                >
                  {shown.title}
                </h2>
                <div className="relative mb-8 aspect-[16/10] overflow-hidden rounded-xl border border-line bg-raised">
                  <Image src={lead.src} alt={lead.alt} fill sizes="(min-width: 1200px) 870px, 94vw" className="object-cover object-top" />
                </div>
                <div className="max-w-[68ch] space-y-4 text-base leading-relaxed sm:text-lg">
                  {study.overview.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {shown.liveUrl && (
                    <a href={shown.liveUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                      Live site <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {shown.githubUrl && (
                    <a href={shown.githubUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                      Source on GitHub <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {study.linkNote && <p className="max-w-[48ch] text-sm leading-relaxed text-muted">{study.linkNote}</p>}
                </div>
              </section>

              <Section id="problem" title="The problem">
                <p className="max-w-[68ch] text-base leading-relaxed">{study.problem}</p>
              </Section>

              <Section id="solution" title="The solution">
                <p className="max-w-[68ch] text-base leading-relaxed">{study.solution}</p>
              </Section>

              <Section id="architecture" title="Architecture and stack">
                <ol className="mb-8">
                  {study.architecture.map((stage, index) => (
                    <li key={stage.title} className="relative grid gap-x-6 pb-6 pl-7 last:pb-0 sm:grid-cols-[11rem_1fr]">
                      {index < study.architecture.length - 1 && (
                        <span className="absolute bottom-0 left-[5px] top-3 w-px bg-violet-400/40" aria-hidden="true" />
                      )}
                      <span className="absolute left-0 top-[7px] h-[11px] w-[11px] rounded-full border-2 border-violet-400 bg-surface" aria-hidden="true" />
                      <h4 className="font-medium text-white">{stage.title}</h4>
                      <p className="leading-relaxed">{stage.detail}</p>
                    </li>
                  ))}
                </ol>
                <p className="leading-relaxed">
                  <span className="text-muted">Built with </span>
                  <span className="text-white">{shown.technologies.join(", ")}</span>
                </p>
              </Section>

              <Section id="features" title="Key features">
                <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                  {study.features.map((feature) => (
                    <div key={feature.title}>
                      <dt className="mb-1 font-medium text-white">{feature.title}</dt>
                      <dd className="leading-relaxed">{feature.detail}</dd>
                    </div>
                  ))}
                </dl>
              </Section>

              <Section id="decisions" title="Challenges and decisions">
                <ul className="space-y-6">
                  {study.decisions.map(({ challenge, decision }) => (
                    <li key={challenge} className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
                      <div>
                        <h4 className="mb-1 text-sm text-muted">Challenge</h4>
                        <p className="leading-relaxed">{challenge}</p>
                      </div>
                      <div>
                        <h4 className="mb-1 text-sm text-gold-300">Decision</h4>
                        <p className="leading-relaxed text-white">{decision}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section id="results" title="Results and current status">
                <div className="max-w-[68ch] space-y-4 leading-relaxed">
                  {study.results.map((result) => (
                    <p key={result}>{result}</p>
                  ))}
                </div>
              </Section>

              <Section id="screens" title="Screens">
                <p className="mb-6 text-sm text-muted">Cover image: {lead.caption}</p>
                <div className="space-y-8">
                  {otherShots.map((shot) => (
                    <figure key={shot.src}>
                      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-raised">
                        <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 1200px) 870px, 94vw" className="object-cover object-top" />
                      </div>
                      <figcaption className="mt-3 text-sm leading-relaxed text-muted">{shot.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </Section>

              <button
                type="button"
                onClick={() => onSelect(step(1))}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 border-t border-line pt-8 text-left"
              >
                <span>
                  <span className="mb-1 block text-sm text-muted">Next case study</span>
                  <span className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{step(1).title}</span>
                </span>
                <span aria-hidden="true" className="text-2xl text-gold-300 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
