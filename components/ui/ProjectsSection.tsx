"use client";

import { useEffect, useRef, useState } from "react";
import { Project, ProjectCategory, PROJECTS_DATA } from "@/data/projects";
import ProjectCard from "@/components/ui/ProjectCard";
import ProjectDetailModal from "@/components/ui/ProjectDetailModal";

const FILTER_TABS: { label: string; value: ProjectCategory }[] = [
  { label: "ALL PROJECTS", value: "all" },
  { label: "FULL STACK", value: "fullstack" },
  { label: "FRONTEND / WEB", value: "frontend" },
  { label: "3D & INTERACTIVE", value: "3d" },
];

export default function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectCategory>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // One-time cinematic scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEntered(true);
            observer.disconnect(); // Trigger once per page load
          }
        });
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const filteredProjects =
    filter === "all"
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === filter);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="py-24 relative z-10 scroll-mt-20 overflow-hidden"
    >
      {/* Subtle Animated Technical Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {/* Faint Cyber Technical Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.03)_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

        {/* Slow Radial Glow Drift */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-purple-600/10 rounded-full blur-3xl animate-glowDrift" />

        {/* Technical HUD Coordinates Marker */}
        <div className="absolute top-8 right-8 font-mono text-[9px] text-purple-400/25 tracking-widest hidden md:block select-none">
          LOC: 13.0827° N, 80.2707° E // REC.CSE.SEC // SYS.VER.5.0
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with Staggered Scroll Reveal */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-purple-500/20 pb-8">
          <div>
            {/* Step 1: Label */}
            <div
              className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2 transition-all duration-700 ease-out"
              style={{
                opacity: hasEntered ? 1 : 0,
                transform: hasEntered ? "translateY(0)" : "translateY(15px)",
                transitionDelay: "100ms",
              }}
            >
              <span className="text-purple-400">03 //</span> SYSTEM ARCHITECTURE
            </div>

            {/* Step 2: Heading */}
            <h2
              className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight transition-all duration-700 ease-out"
              style={{
                opacity: hasEntered ? 1 : 0,
                transform: hasEntered ? "translateY(0)" : "translateY(20px)",
                transitionDelay: "200ms",
              }}
            >
              FEATURED PROJECTS &amp; CODE
            </h2>
          </div>

          {/* Step 3: Description */}
          <p
            className="font-mono text-xs text-purple-300/70 max-w-md mt-4 md:mt-0 transition-all duration-700 ease-out"
            style={{
              opacity: hasEntered ? 1 : 0,
              transform: hasEntered ? "translateY(0)" : "translateY(20px)",
              transitionDelay: "300ms",
            }}
          >
            Practical engineering projects spanning student utilities, client full-stack applications, modern business platforms, and interactive 3D WebGL experiences.
          </p>
        </div>

        {/* Step 4: Filter Pills with Stagger */}
        <div
          className="flex flex-wrap gap-2 mb-10 transition-all duration-700 ease-out"
          style={{
            opacity: hasEntered ? 1 : 0,
            transform: hasEntered ? "translateY(0)" : "translateY(20px)",
            transitionDelay: "400ms",
          }}
        >
          {FILTER_TABS.map((tab) => {
            const count =
              tab.value === "all"
                ? PROJECTS_DATA.length
                : PROJECTS_DATA.filter((p) => p.category === tab.value).length;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={`px-4 py-2 rounded-lg font-mono text-xs tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                  filter === tab.value
                    ? "bg-cyan-500/20 border border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.3)] scale-[1.02]"
                    : "bg-purple-950/30 border border-purple-500/20 text-purple-300 hover:border-purple-500/40 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-75 px-1.5 py-0.2 rounded bg-purple-900/40 border border-purple-500/20 font-bold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Step 5: Interactive Projects Grid with Staggered Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              className="transition-all duration-700 ease-out"
              style={{
                opacity: hasEntered ? 1 : 0,
                transform: hasEntered ? "translateY(0)" : "translateY(30px)",
                filter: hasEntered ? "blur(0px)" : "blur(4px)",
                transitionDelay: `${500 + idx * 120}ms`,
              }}
            >
              <ProjectCard
                project={project}
                onSelect={(p) => setSelectedProject(p)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      <ProjectDetailModal
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
