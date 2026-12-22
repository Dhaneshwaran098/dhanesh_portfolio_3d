"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Project } from "@/data/projects";

type ProjectDetailModalProps = {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
};

const HEADING = "mb-3 text-base font-semibold text-white";
const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-5 text-base font-medium text-white transition-colors hover:border-violet-400";

export default function ProjectDetailModal({ project, isOpen, onClose }: ProjectDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Save scroll position and prevent body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus moves into the dialog, and back to where it was afterwards
    const opener = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  // Rendered on the body: inside its section it would sit underneath the navigation bar
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-ink/85 p-3 font-sans backdrop-blur-md animate-fadeIn sm:p-6"
      onClick={onClose}
    >
      <div
        // Lets the wheel scroll this dialog instead of the smooth-scrolled page
        data-lenis-prevent="true"
        className="custom-scrollbar relative max-h-[90dvh] w-full max-w-3xl animate-modalEnter overflow-y-auto overscroll-contain rounded-2xl border border-line-strong bg-surface p-6 text-body sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="mb-2 text-sm text-muted">
              {project.categoryLabel} <span className="ml-2 text-gold-300">{project.status}</span>
            </p>
            <h2 id="project-modal-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {project.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-body transition-colors hover:border-violet-400/50 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {project.image && (
          <div className="relative mb-6 h-64 w-full overflow-hidden rounded-xl border border-line sm:h-72">
            <Image src={project.image} alt={project.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 800px" />
          </div>
        )}

        <div className="mb-8 space-y-4 text-base leading-relaxed">
          <p className="text-lg leading-relaxed text-white">{project.shortDescription}</p>
          <p>{project.detailedDescription}</p>
        </div>

        <h3 className={HEADING}>Key features</h3>
        <ul className="mb-8 space-y-2.5 text-base leading-relaxed">
          {project.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <h3 className={HEADING}>Technologies</h3>
        <div className="mb-8 flex flex-wrap gap-2 text-sm">
          {project.technologies.map((tech) => (
            <span key={tech} className="rounded-md border border-line bg-white/[0.03] px-3 py-1">
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              Live site <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              Source code <span aria-hidden="true">↗</span>
            </a>
          )}
          {!project.liveUrl && !project.githubUrl && (
            <p className="text-sm text-muted">No public link or repository for this project yet.</p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
