"use client";

import { pointerGlow } from "@/components/ui/pointerGlow";
import { Project } from "@/data/projects";

type ProjectCardProps = {
  project: Project;
  onSelect: (project: Project) => void;
};

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(project);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(project)}
      onKeyDown={handleKeyDown}
      {...pointerGlow}
      aria-label={`View details for ${project.title}`}
      className="glow-card group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-6 hover:border-violet-400/50 hover:shadow-[0_16px_50px_rgba(0,0,0,0.5)] sm:p-8"
    >
      <div className="relative">
        <p className="mb-3 text-sm text-muted">{project.categoryLabel}</p>
        <h3 className="mb-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">{project.title}</h3>
        <p className="mb-5 text-base leading-relaxed text-body">{project.shortDescription}</p>

        <ul className="mb-6 space-y-2 text-sm leading-relaxed text-muted">
          {project.features.slice(0, 3).map((highlight) => (
            <li key={highlight} className="flex items-start gap-3">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative">
        <div className="mb-5 flex flex-wrap gap-2 text-sm text-body">
          {project.technologies.slice(0, 4).map((tech) => (
            <span key={tech} className="rounded-md border border-line bg-white/[0.03] px-2.5 py-1">
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="px-1 py-1 text-muted">+{project.technologies.length - 4} more</span>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
          <span className="text-gold-300">{project.status}</span>
          <span className="font-medium text-violet-300 transition-transform duration-200 group-hover:translate-x-1">View details →</span>
        </div>
      </div>
    </div>
  );
}
