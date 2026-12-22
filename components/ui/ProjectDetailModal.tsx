"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Project } from "@/data/projects";

type ProjectDetailModalProps = {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
};

export default function ProjectDetailModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Save scroll position and prevent body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Auto-focus close button for keyboard accessibility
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
    };
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#030207]/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-purple-500/40 bg-[#0c0817]/95 p-6 sm:p-8 text-white shadow-[0_0_60px_rgba(168,85,247,0.25)] focus:outline-none animate-modalEnter scrollbar-thin scrollbar-thumb-purple-900 scrollbar-track-transparent"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Top Accent Gradient Border */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 via-purple-500 to-transparent" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-purple-900/50 pb-5 mb-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="font-bold text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30">
                {project.id}
              </span>
              <span className="text-purple-300 px-2 py-0.5 rounded bg-purple-950/60 border border-purple-500/30">
                {project.tag}
              </span>
              <span className="text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-statusPulse" />
                {project.status}
              </span>
            </div>
            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-black text-white tracking-tight"
            >
              {project.title}
            </h2>
          </div>

          {/* Close Button */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-500/30 hover:border-cyan-400 bg-purple-950/40 hover:bg-cyan-950/40 text-purple-300 hover:text-white font-mono text-xs transition-colors cursor-pointer"
          >
            <span>✕</span>
            <span className="hidden sm:inline text-[10px] text-purple-400/80">[ESC]</span>
          </button>
        </div>

        {/* Visual Blueprint / Screenshot Area with Animated Scanline */}
        {project.image ? (
          <div className="relative mb-6 rounded-xl overflow-hidden border border-purple-500/30 h-64 sm:h-72 w-full">
            <Image
              src={project.image}
              alt={project.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
            {/* Subtle sweep line on open */}
            <div className="pointer-events-none absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] animate-blueprintScan" />
          </div>
        ) : (
          <div className="relative mb-6 rounded-xl border border-purple-500/30 bg-gradient-to-br from-purple-950/30 via-[#07050d] to-cyan-950/20 p-6 sm:p-8 overflow-hidden">
            {/* Schematic Grid Lines with subtle illumination */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.08)_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

            {/* Sweep Scanline across blueprint */}
            <div className="pointer-events-none absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] animate-blueprintScan z-20" />
            
            {/* Schematic Corner Crosshairs with glow */}
            <div className="absolute top-2.5 left-2.5 text-cyan-400 font-mono text-xs shadow-[0_0_8px_#22d3ee]">+</div>
            <div className="absolute top-2.5 right-2.5 text-cyan-400 font-mono text-xs shadow-[0_0_8px_#22d3ee]">+</div>
            <div className="absolute bottom-2.5 left-2.5 text-cyan-400 font-mono text-xs shadow-[0_0_8px_#22d3ee]">+</div>
            <div className="absolute bottom-2.5 right-2.5 text-cyan-400 font-mono text-xs shadow-[0_0_8px_#22d3ee]">+</div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-cyan-400 block mb-1 uppercase flex items-center gap-1.5 justify-center sm:justify-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  SCHEMATIC MATRIX // {project.id}
                </span>
                <div className="text-lg sm:text-xl font-bold text-white font-mono">
                  {project.title}
                </div>
                <div className="font-mono text-xs text-purple-300/80 mt-1">
                  CATEGORY: {project.categoryLabel}
                </div>
              </div>

              <div className="px-4 py-2 rounded-lg bg-purple-950/60 border border-purple-500/30 font-mono text-xs text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
                {project.metrics}
              </div>
            </div>
          </div>
        )}

        {/* Short & Detailed Description */}
        <div className="space-y-4 mb-8">
          <div>
            <h4 className="font-mono text-xs font-bold text-cyan-400 tracking-wider uppercase mb-1.5">
              {"//"} OVERVIEW
            </h4>
            <p className="text-sm sm:text-base text-purple-100/90 leading-relaxed font-sans">
              {project.shortDescription}
            </p>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold text-purple-400 tracking-wider uppercase mb-1.5">
              {"//"} DETAILED SPECIFICATION
            </h4>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed font-sans">
              {project.detailedDescription}
            </p>
          </div>
        </div>

        {/* Key Features */}
        <div className="mb-8">
          <h4 className="font-mono text-xs font-bold text-cyan-400 tracking-wider uppercase mb-3 flex items-center gap-2">
            <span className="text-purple-400">01 //</span> KEY CAPABILITIES &amp; ARCHITECTURE
          </h4>
          <ul className="space-y-2 font-mono text-xs text-purple-200/90">
            {project.features.map((feature, idx) => (
              <li
                key={idx}
                className="p-2.5 rounded-lg bg-purple-950/30 border border-purple-500/20 flex items-start gap-2.5"
              >
                <span className="text-cyan-400 mt-0.5">▹</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technology Stack */}
        <div className="mb-8">
          <h4 className="font-mono text-xs font-bold text-cyan-400 tracking-wider uppercase mb-3 flex items-center gap-2">
            <span className="text-purple-400">02 //</span> APPLIED TECHNOLOGIES
          </h4>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 rounded-lg bg-purple-950/50 border border-purple-500/30 text-xs font-mono text-purple-200"
              >
                #{tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-6 border-t border-purple-900/50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg border border-cyan-400/80 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200 hover:text-white font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(6,182,212,0.2)] flex items-center gap-2"
              >
                <span>SOURCE CODE</span>
                <span className="text-cyan-300">↗</span>
              </a>
            ) : (
              <span
                className="px-4 py-2.5 rounded-lg border border-purple-500/20 bg-purple-950/20 text-purple-400/60 font-mono text-xs tracking-wider cursor-not-allowed inline-flex items-center gap-1.5"
                title="Repository link can be connected in central data"
              >
                <span>🔒 REPOSITORY (ON REQUEST)</span>
              </span>
            )}

            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg border border-emerald-400/80 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 hover:text-white font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(52,211,153,0.2)] flex items-center gap-2"
              >
                <span>LIVE DEMO</span>
                <span className="text-emerald-300">↗</span>
              </a>
            ) : (
              <span
                className="px-4 py-2.5 rounded-lg border border-purple-500/20 bg-purple-950/20 text-purple-400/60 font-mono text-xs tracking-wider cursor-not-allowed inline-flex items-center gap-1.5"
                title="Live deployment link can be connected in central data"
              >
                <span>🌐 LOCAL / CLIENT SYSTEM</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg border border-purple-500/40 hover:border-purple-300 bg-purple-950/40 text-purple-300 hover:text-white font-mono text-xs tracking-wider transition-colors cursor-pointer"
          >
            CLOSE DETAILS
          </button>
        </div>
      </div>
    </div>
  );
}
