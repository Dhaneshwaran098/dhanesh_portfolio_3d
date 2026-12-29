"use client";

import { useEffect, useRef, useState } from "react";
import SectionHeader from "@/components/ui/SectionHeader";

type Milestone = {
  id: string;
  period: string;
  role: string;
  institution: string;
  type: "Internship" | "Undergraduate degree";
  location: string;
  statusBadge: string;
  overview: string;
  highlights: string[];
  skills: string[];
};

const MILESTONES: Milestone[] = [
  {
    id: "EXP_01",
    period: "December 2025 – January 2026",
    role: "Full Stack Developer Intern",
    institution: "Altruisty Innovation Pvt Ltd",
    type: "Internship",
    location: "Chennai, India",
    statusBadge: "Completed",
    overview: "Software engineering internship focused on full-stack web application development and portal engineering.",
    highlights: [
      "Worked on full-stack web development and built a student portal during the internship.",
      "Developed responsive frontend interfaces and integrated backend application routes.",
      "Assisted in database management, form validations, and functional workflow testing across the full development stack.",
    ],
    skills: ["JavaScript", "HTML5", "CSS3", "Node.js", "Express.js", "MySQL", "Git"],
  },
  {
    id: "EDU_01",
    period: "2024 – 2028 (expected)",
    role: "B.E. Computer Science and Engineering (Cyber Security)",
    institution: "Rajalakshmi Engineering College",
    type: "Undergraduate degree",
    location: "Chennai, India",
    statusBadge: "2nd year completed, 7.9 CGPA",
    overview: "Four-year undergraduate degree curriculum focused on computer science fundamentals and cyber defense specialization.",
    highlights: [
      "Completed 2nd year of undergraduate studies with an academic record of 7.9 CGPA.",
      "Academic specialization in Cyber Security, Network Security, Cryptography, and defensive computing principles.",
      "Undergraduate coursework in Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, and OOP.",
      "Actively developing practical web applications, solving algorithmic challenges, and exploring interactive 3D web interfaces.",
    ],
    skills: ["Python", "C", "DSA", "Network Security", "Cryptography", "DBMS", "Computer Networks", "OOP"],
  },
];

/** How far down the screen the gold marker sits while it travels, as a share of the screen height */
const MARKER_LINE = 0.45;
const MARKER_SIZE = 16;
/** Distance from the top of a card to its dot on the line (top-2) */
const DOT_OFFSET = 8;

export default function ExperienceSection() {
  const [activeId, setActiveId] = useState(MILESTONES[0].id);
  const lineRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);

  // The gold marker follows the scroll down the line, and the last card it has reached is highlighted
  useEffect(() => {
    const line = lineRef.current;
    const marker = markerRef.current;
    if (!line || !marker) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = line.getBoundingClientRect();
      const y = Math.min(Math.max(window.innerHeight * MARKER_LINE - top, DOT_OFFSET), height - MARKER_SIZE);
      // Written straight to the marker, so scrolling does not re-render the section
      marker.style.translate = `0 ${y}px`;
      const cards = [...line.querySelectorAll<HTMLElement>("[data-milestone]")];
      const reached = cards.findLast((card) => card.offsetTop + DOT_OFFSET <= y + 1) ?? cards[0];
      setActiveId(reached.dataset.milestone!);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  /** Brings a card's dot to the marker, which highlights it */
  const goTo = (id: string) => {
    const card = lineRef.current?.querySelector(`[data-milestone="${id}"]`);
    if (!card) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({
      top: card.getBoundingClientRect().top + DOT_OFFSET - window.innerHeight * MARKER_LINE + 1,
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <section id="experience" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionHeader label="Experience" title="Experience and education">
          Internship experience and undergraduate study in Computer Science and Cyber Security.
        </SectionHeader>

        {/* Timeline List */}
        <div ref={lineRef} className="relative border-l-2 border-line ml-3 sm:ml-8 pl-5 sm:pl-10 space-y-10">
          <div
            ref={markerRef}
            data-timeline-marker
            aria-hidden="true"
            className="absolute -left-[9px] top-0 z-10 h-4 w-4 translate-y-2 rounded-full border-2 border-gold-200 bg-gold-400 shadow-[0_0_12px_rgba(226,176,101,0.45)]"
          />
          {MILESTONES.map((item) => {
            const isActive = activeId === item.id;

            return (
              <div key={item.id} data-milestone={item.id} className="relative group">
                {/* The stop on the line that the gold marker travels to */}
                <div className="absolute -left-[29px] sm:-left-[49px] top-2 w-4 h-4 rounded-full border-2 border-violet-400/50 bg-ink transition-colors duration-300 group-hover:bg-violet-950" />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => goTo(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      goTo(item.id);
                    }
                  }}
                  aria-label={`${item.role} at ${item.institution}`}
                  className={`rounded-xl border p-6 sm:p-8 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold-400/70 ${
                    isActive
                      ? "border-violet-400/50 bg-raised shadow-[0_10px_35px_rgba(139,92,246,0.18)]"
                      : "border-line bg-surface/85 hover:border-violet-400/50 hover:shadow-[0_10px_25px_rgba(139,92,246,0.1)]"
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-sm font-semibold text-gold-300">
                      {item.period}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="px-2.5 py-0.5 rounded bg-white/[0.03] border border-line text-body">
                        {item.type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-gold-400/10 border border-gold-400/30 text-gold-300 font-semibold">
                        {item.statusBadge}
                      </span>
                      <span className="text-muted">{item.location}</span>
                    </div>
                  </div>

                  {/* Title & Institution */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 group-hover:text-violet-300 transition-colors">
                    {item.role}
                  </h3>
                  <h4 className="text-base text-violet-300 mb-4">
                    {item.institution}
                  </h4>

                  {/* Overview */}
                  <p className="text-base text-body leading-relaxed font-sans mb-5">
                    {item.overview}
                  </p>

                  {/* Achievements Checklist */}
                  <ul className="space-y-2 mb-6 text-base text-body leading-relaxed font-sans">
                    {item.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Skills tags */}
                  <div className="pt-4 border-t border-line flex flex-wrap gap-1.5">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-md bg-white/[0.03] border border-line text-sm text-body"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
