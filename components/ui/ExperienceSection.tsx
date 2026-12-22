"use client";

import { useState } from "react";

type Milestone = {
  id: string;
  period: string;
  role: string;
  institution: string;
  type: "INTERNSHIP" | "UNDERGRADUATE DEGREE";
  location: string;
  statusBadge: string;
  overview: string;
  highlights: string[];
  skills: string[];
};

const MILESTONES: Milestone[] = [
  {
    id: "EXP_01",
    period: "DECEMBER 2025 — JANUARY 2026",
    role: "Full Stack Developer Intern",
    institution: "Altruisty Innovation Pvt Ltd",
    type: "INTERNSHIP",
    location: "CHENNAI, INDIA",
    statusBadge: "COMPLETED",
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
    period: "2024 — 2028 (EXPECTED)",
    role: "B.E. Computer Science and Engineering (Cyber Security)",
    institution: "Rajalakshmi Engineering College",
    type: "UNDERGRADUATE DEGREE",
    location: "CHENNAI, INDIA",
    statusBadge: "2ND YEAR COMPLETED · 7.9 CGPA",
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

export default function ExperienceSection() {
  const [activeId, setActiveId] = useState<string | null>("EXP_01");

  return (
    <section id="experience" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-purple-500/20 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2">
              <span className="text-purple-400">04 //</span> CHRONOLOGY
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              EXPERIENCE &amp; EDUCATION
            </h2>
          </div>
          <p className="font-mono text-xs text-purple-300/70 max-w-md mt-4 md:mt-0">
            Chronological milestones spanning industry software internship experience and undergraduate degree coursework in Computer Science &amp; Cyber Security.
          </p>
        </div>

        {/* Timeline List */}
        <div className="relative border-l-2 border-purple-500/30 ml-3 sm:ml-8 pl-5 sm:pl-10 space-y-10 max-w-4xl">
          {MILESTONES.map((item) => {
            const isActive = activeId === item.id;

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Node Glow */}
                <div
                  className={`absolute -left-[27px] sm:-left-[47px] top-2 w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                    isActive
                      ? "bg-cyan-400 border-white shadow-[0_0_15px_#22d3ee] scale-110"
                      : "bg-[#07050d] border-cyan-400 group-hover:bg-cyan-400/80 shadow-[0_0_10px_#22d3ee]"
                  }`}
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveId(item.id);
                    }
                  }}
                  aria-label={`${item.role} at ${item.institution}`}
                  className={`rounded-xl border p-6 sm:p-8 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400/60 ${
                    isActive
                      ? "border-cyan-400/80 bg-[#100a20] shadow-[0_10px_35px_rgba(6,182,212,0.18)]"
                      : "border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md hover:border-purple-400/50 hover:shadow-[0_10px_25px_rgba(168,85,247,0.1)]"
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold text-cyan-400 tracking-widest">
                      {item.period}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="px-2.5 py-0.5 rounded bg-purple-950/60 border border-purple-500/30 text-purple-300">
                        {item.type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 font-semibold">
                        {item.statusBadge}
                      </span>
                      <span className="text-purple-400/60">{item.location}</span>
                    </div>
                  </div>

                  {/* Title & Institution */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 group-hover:text-cyan-200 transition-colors">
                    {item.role}
                  </h3>
                  <h4 className="text-sm font-mono text-purple-300 mb-4">
                    @ {item.institution}
                  </h4>

                  {/* Overview */}
                  <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed font-sans mb-5">
                    {item.overview}
                  </p>

                  {/* Achievements Checklist */}
                  <ul className="space-y-2 mb-6 text-xs sm:text-sm text-purple-100/90 leading-relaxed font-sans">
                    {item.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-cyan-400 font-mono mt-0.5">▹</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Skills tags */}
                  <div className="pt-4 border-t border-purple-900/40 flex flex-wrap gap-1.5">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded bg-purple-950/50 border border-purple-500/20 text-[11px] font-mono text-purple-300"
                      >
                        #{skill}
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
