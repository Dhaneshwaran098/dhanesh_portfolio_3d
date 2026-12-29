"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import ProjectCard, { type ProjectCardLayout } from "@/components/ui/ProjectCard";
import SectionHeader from "@/components/ui/SectionHeader";
import { PROJECTS_DATA, type Project, type ProjectGroup } from "@/data/projects";

// The write-ups are only needed once someone shows interest, so they stay out of the first download
const loadDialog = () => import("@/components/ui/ProjectDetailModal");
const ProjectDetailModal = dynamic(loadDialog, { ssr: false });
const prepareDialog = () => void loadDialog();

const GROUPS: { id: ProjectGroup; title: string }[] = [
  { id: "internship", title: "Internship projects" },
  { id: "applied", title: "Applied projects" },
  { id: "independent", title: "Academic and personal projects" },
];
const VISIBLE_GROUPS = GROUPS.filter(({ id }) => PROJECTS_DATA.some((project) => project.group === id));

const PLACEMENT: Record<Project["id"], { layout: ProjectCardLayout; span: string }> = {
  crashvision: { layout: "large", span: "lg:col-span-7" },
  "permission-portal": { layout: "small", span: "lg:col-span-5" },
  "rice-export": { layout: "small", span: "lg:col-span-5" },
  honeypot: { layout: "large", span: "lg:col-span-7" },
  portfolio: { layout: "wide", span: "md:col-span-2 lg:col-span-12" },
};

export default function ProjectsSection() {
  // Kept after the first opening, so the dialog can animate out
  const [dialogUsed, setDialogUsed] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // One-time scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setHasEntered(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const openProject = useCallback((project: Project) => {
    setDialogUsed(true);
    setSelected(project);
  }, []);
  const closeProject = useCallback(() => setSelected(null), []);

  return (
    <section ref={sectionRef} id="projects" className="relative z-10 scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader label="Projects" title="Selected work" revealed={hasEntered}>
          Five projects, each with a case study on the problem, the design and what still needs work.
        </SectionHeader>

        <div className="space-y-10 sm:space-y-14 lg:space-y-20">
          {VISIBLE_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="mb-4 text-lg sm:mb-6 font-medium text-body lg:mb-8">{group.title}</h3>
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-16">
                {PROJECTS_DATA.filter((project) => project.group === group.id).map((project, index) => {
                  const { layout, span } = PLACEMENT[project.id];
                  return (
                    <div
                      key={project.id}
                      className={`transition-all duration-700 ease-out ${span} ${hasEntered ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
                      style={{ transitionDelay: `${120 + index * 100}ms` }}
                    >
                      <ProjectCard project={project} layout={layout} onOpen={openProject} onPrepare={prepareDialog} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {dialogUsed && <ProjectDetailModal project={selected} onSelect={openProject} onClose={closeProject} />}
    </section>
  );
}
