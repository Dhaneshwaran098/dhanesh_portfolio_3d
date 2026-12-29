"use client";

import Image from "next/image";
import { memo } from "react";
import { pointerGlow } from "@/components/ui/pointerGlow";
import type { Project } from "@/data/projects";

export type ProjectCardLayout = "wide" | "large" | "small";

type ProjectCardProps = {
  project: Project;
  layout: ProjectCardLayout;
  onOpen: (project: Project) => void;
  onPrepare: () => void;
};

const SIZES: Record<ProjectCardLayout, string> = {
  wide: "(min-width: 1024px) 640px, (min-width: 768px) 50vw, 94vw",
  large: "(min-width: 1024px) 600px, (min-width: 768px) 46vw, 94vw",
  small: "(min-width: 1024px) 440px, (min-width: 768px) 46vw, 94vw",
};

const LINK =
  "relative z-10 inline-flex min-h-11 items-center gap-1.5 text-sm text-body underline decoration-line-strong underline-offset-4 transition-colors hover:text-white hover:decoration-gold-300";

function ProjectCard({ project, layout, onOpen, onPrepare }: ProjectCardProps) {
  const wide = layout === "wide";

  return (
    <article
      {...pointerGlow}
      onPointerEnter={onPrepare}
      className={`project-card group relative flex h-full flex-col gap-4 sm:gap-5 ${wide ? "md:flex-row md:items-center md:gap-8 lg:gap-12" : ""}`}
    >
      <div
        className={`project-stage relative aspect-video sm:aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-line ${
          wide ? "md:w-[55%] lg:w-[60%]" : "lg:aspect-auto lg:h-[23rem]"
        }`}
      >
        <div className={`project-shot project-shot--cover absolute inset-0 overflow-hidden ${
            project.detail
              ? "sm:inset-auto sm:left-[6%] sm:top-[9%] sm:aspect-[16/10] sm:w-[84%] sm:rounded-lg sm:shadow-[0_24px_60px_rgb(0_0_0/0.55)]"
              : "bg-[#090f1c]"
          }`}>
          <Image src={project.cover.src} alt={project.cover.alt} fill sizes={SIZES[layout]} className={project.detail ? "object-cover object-top" : "object-contain"} />
        </div>
        {/* Second layer from the same project; phones skip it, and its download */}
        {project.detail && (
          <div
            className="project-shot project-shot--detail absolute bottom-[7%] right-[4%] hidden aspect-[16/10] w-[34%] overflow-hidden rounded-md shadow-[0_18px_44px_rgb(0_0_0/0.7)] ring-1 ring-white/20 sm:block"
            aria-hidden="true"
          >
            <Image src={project.detail.src} alt="" fill sizes="280px" className="object-cover object-left-top" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 grow flex-col">
        <p className="mb-1 text-sm text-muted sm:mb-2">
          <span className="text-gold-300">{project.status}</span>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          {project.origin}
        </p>
        <h4 className={`mb-2 text-balance text-2xl sm:mb-3 font-semibold tracking-tight text-white ${wide ? "lg:text-4xl" : "lg:text-[1.75rem]"}`}>
          {project.title}
        </h4>
        <p className="mb-2 max-w-[60ch] text-base leading-relaxed text-body sm:mb-3">{project.shortDescription}</p>
        <p className="mb-3 text-sm leading-relaxed text-muted sm:mb-4">{project.technologies.join(", ")}</p>

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1">
          {/* The button's hit area covers the whole card; the links sit above it */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpen(project)}
            onFocus={onPrepare}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-white/[0.03] px-4 text-sm font-medium text-white transition-colors after:absolute after:inset-0 after:content-[''] group-hover:border-violet-400 group-hover:bg-violet-500/15"
          >
            View case study<span className="sr-only">: {project.title}</span>
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              Live site<span className="sr-only"> of {project.title}, opens in a new tab</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              GitHub<span className="sr-only"> repository for {project.title}, opens in a new tab</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(ProjectCard);
