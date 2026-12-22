"use client";

import { useRef, useState } from "react";
import { Project } from "@/data/projects";

type ProjectCardProps = {
  project: Project;
  onSelect: (project: Project) => void;
};

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [scanKey, setScanKey] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    // Check if pointer is coarse/touch or reduced motion
    const isCoarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    if (!isCoarse) {
      // Calculate subtle tilt (max ±1.8 deg on X, max ±2.5 deg on Y)
      const tiltX = -((y / rect.height) - 0.5) * 3.6;
      const tiltY = ((x / rect.width) - 0.5) * 5.0;
      setTilt({ x: tiltX, y: tiltY });
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    setScanKey((prev) => prev + 1); // Trigger single scanline sweep on hover
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(project);
    }
  };

  // Subtle internal parallax offset
  const parallaxX = isHovered ? tilt.y * 0.8 : 0;
  const parallaxY = isHovered ? -tilt.x * 0.8 : 0;

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(project)}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`View detailed specifications for ${project.title}`}
      style={{
        transform:
          isHovered
            ? `perspective(1000px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) translateY(-6px)`
            : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      }}
      className="group relative rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ease-out hover:border-cyan-400/70 hover:shadow-[0_12px_45px_rgba(6,182,212,0.2)] cursor-pointer overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-400/60 focus:border-cyan-400"
    >
      {/* Primary Cursor-Following Radial Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl transition-opacity duration-300 z-0"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, rgba(168, 85, 247, 0.16), transparent 70%)`,
        }}
      />

      {/* Secondary Cyan Accent Core Light Layer */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl transition-opacity duration-300 z-0"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(220px circle at ${mousePos.x}px ${mousePos.y}px, rgba(34, 211, 238, 0.12), transparent 75%)`,
        }}
      />

      {/* Single Sweep Holographic Scanline on Hover */}
      {isHovered && (
        <div
          key={scanKey}
          className="pointer-events-none absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_#22d3ee] animate-cardScanline z-20"
        />
      )}

      {/* HUD Corner Brackets */}
      <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-purple-500/30 group-hover:border-cyan-400/80 transition-colors pointer-events-none" />
      <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-purple-500/30 group-hover:border-cyan-400/80 transition-colors pointer-events-none" />
      <div className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-purple-500/30 group-hover:border-cyan-400/80 transition-colors pointer-events-none" />
      <div className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-purple-500/30 group-hover:border-cyan-400/80 transition-colors pointer-events-none" />

      {/* Decorative Corner Glow */}
      <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-purple-500/15 to-transparent rounded-bl-full pointer-events-none transition-opacity duration-300 group-hover:from-cyan-500/20" />

      {/* Card Content Top with subtle parallax shift */}
      <div
        className="relative z-10 transition-transform duration-200"
        style={{
          transform: `translate(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px)`,
        }}
      >
        {/* Card Identifier & Tag */}
        <div className="flex items-center justify-between font-mono text-[10px] text-purple-400/80 mb-3.5">
          <span className="font-semibold text-cyan-300 group-hover:text-cyan-200 transition-colors flex items-center gap-1.5">
            <span className="inline-block w-1 h-1 rounded-full bg-cyan-400 opacity-60 group-hover:opacity-100" />
            {project.id}
          </span>
          <span className="px-2.5 py-0.5 rounded bg-purple-950/60 border border-purple-500/20 text-purple-300 group-hover:border-purple-500/40 group-hover:text-purple-100 transition-colors">
            {project.tag}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-cyan-200 transition-colors tracking-tight">
          {project.title}
        </h3>

        {/* Short Description */}
        <p className="text-sm text-purple-200/80 leading-relaxed mb-5">
          {project.shortDescription}
        </p>

        {/* Key Features Highlights */}
        <ul className="space-y-1.5 mb-6 text-xs text-purple-300/90 font-mono">
          {project.features.slice(0, 3).map((highlight, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 transition-transform duration-200"
              style={{
                transform: isHovered ? "translateX(2px)" : "translateX(0px)",
                transitionDelay: `${idx * 40}ms`,
              }}
            >
              <span className="text-cyan-400 group-hover:text-cyan-300 transition-colors">▹</span>
              <span className="line-clamp-1">{highlight}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Card Content Bottom */}
      <div className="relative z-10">
        {/* Tech Badges with staggered hover effect */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.technologies.slice(0, 4).map((tech, idx) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded bg-purple-950/40 border border-purple-500/20 text-[11px] font-mono text-purple-300 group-hover:border-purple-400/50 group-hover:text-purple-100 group-hover:bg-purple-900/40 transition-all"
              style={{
                transitionDelay: `${idx * 35}ms`,
                transform: isHovered ? "translateY(-1px)" : "translateY(0)",
              }}
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="px-2 py-1 rounded bg-purple-950/30 border border-purple-500/20 text-[10px] font-mono text-purple-400">
              +{project.technologies.length - 4} more
            </span>
          )}
        </div>

        {/* Card Bottom Status Bar */}
        <div className="pt-4 border-t border-purple-900/40 flex items-center justify-between font-mono text-[10px]">
          <span className="text-emerald-400 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-statusPulse" />
            <span className="tracking-wider">{project.status}</span>
          </span>
          <span className="text-cyan-300/80 group-hover:text-cyan-200 group-hover:translate-x-1 transition-all flex items-center gap-1 font-bold tracking-wider">
            <span>VIEW SPECS</span>
            <span className="text-cyan-400">▹</span>
          </span>
        </div>
      </div>
    </div>
  );
}
