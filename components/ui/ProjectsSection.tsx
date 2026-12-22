"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Project, ProjectCategory, PROJECTS_DATA } from "@/data/projects";
import ProjectCard from "@/components/ui/ProjectCard";
import ProjectDetailModal from "@/components/ui/ProjectDetailModal";
import SectionHeader from "@/components/ui/SectionHeader";

const FILTER_TABS: { label: string; value: ProjectCategory }[] = [
  { label: "All", value: "all" },
  { label: "Full stack", value: "fullstack" },
  { label: "Frontend", value: "frontend" },
  { label: "3D and interactive", value: "3d" },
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

  const closeProject = useCallback(() => setSelectedProject(null), []);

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeader label="Projects" title="Featured projects" revealed={hasEntered}>
          Student utilities, client web applications and interactive 3D work.
        </SectionHeader>

        {/* Filter Pills with Stagger */}
        <div
          className="flex flex-wrap gap-2 mb-10 transition-all duration-700 ease-out"
          style={{
            opacity: hasEntered ? 1 : 0,
            transform: hasEntered ? "translateY(0)" : "translateY(20px)",
            transitionDelay: "150ms",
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
                aria-pressed={filter === tab.value}
                onClick={() => setFilter(tab.value)}
                className={`min-h-11 px-4 rounded-lg text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                  filter === tab.value
                    ? "bg-violet-500/15 border border-violet-400/50 text-white"
                    : "bg-white/[0.03] border border-line text-body hover:border-violet-400/50 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-sm px-1.5 py-0.5 rounded bg-white/[0.03] border border-line font-bold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Projects Grid with Staggered Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              className="transition-all duration-700 ease-out"
              style={{
                opacity: hasEntered ? 1 : 0,
                transform: hasEntered ? "translateY(0)" : "translateY(30px)",
                transitionDelay: `${200 + idx * 100}ms`,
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
        onClose={closeProject}
      />
    </section>
  );
}
