"use client";

import { useState } from "react";
import SectionHeader from "@/components/ui/SectionHeader";
import TechIcon, { type TechName } from "@/components/ui/TechIcon";

export type SkillStatus = "Core" | "Working with" | "Exploring";

export type SkillItem = {
  name: TechName;
  tag: string;
  status: SkillStatus;
};

export type SkillDomain = {
  id: string;
  title: string;
  category: "all" | "dev" | "cs" | "security" | "tools";
  description: string;
  skills: SkillItem[];
};

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: "grp-01",
    title: "Programming Languages",
    category: "dev",
    description: "Core programming languages utilized for software logic, algorithmic problem solving, and backend services.",
    skills: [
      { name: "Python", tag: "Backend, Scripting & Algorithms", status: "Core" },
      { name: "C", tag: "Low-level Systems & Core CS", status: "Core" },
      { name: "JavaScript", tag: "ES6+, Async & Client/Server Logic", status: "Core" },
    ],
  },
  {
    id: "grp-02",
    title: "Frontend Development",
    category: "dev",
    description: "Building responsive, accessible, and structured modern web user interfaces.",
    skills: [
      { name: "HTML", tag: "Semantic Markup & Accessibility", status: "Core" },
      { name: "CSS", tag: "Responsive Layouts, Flexbox & Grid", status: "Core" },
      { name: "JavaScript", tag: "DOM Manipulation & Client State", status: "Core" },
    ],
  },
  {
    id: "grp-03",
    title: "Backend Development",
    category: "dev",
    description: "Developing RESTful API services, server routing, and server-side application logic.",
    skills: [
      { name: "Node.js", tag: "Asynchronous JavaScript Runtime", status: "Working with" },
      { name: "Express.js", tag: "REST APIs & Middleware Routing", status: "Working with" },
    ],
  },
  {
    id: "grp-04",
    title: "Database Management",
    category: "dev",
    description: "Designing relational schemas, executing queries, and persistent storage management.",
    skills: [
      { name: "MySQL", tag: "Relational Tables & SQL Queries", status: "Working with" },
      { name: "PostgreSQL", tag: "ACID Transactions & Data Integrity", status: "Working with" },
      { name: "SQLite", tag: "Lightweight Embedded Database", status: "Working with" },
    ],
  },
  {
    id: "grp-05",
    title: "Core Computer Science",
    category: "cs",
    description: "Undergraduate computer science foundations ensuring structured algorithmic reasoning.",
    skills: [
      { name: "Data Structures & Algorithms", tag: "Trees, Graphs, Sorting & Complexity", status: "Core" },
      { name: "DBMS", tag: "Relational Modeling & Normalization", status: "Core" },
      { name: "Operating Systems", tag: "Processes, Memory Management & Concurrency", status: "Core" },
      { name: "Computer Networks", tag: "TCP/IP, OSI Layers & Protocol Routing", status: "Core" },
      { name: "Object-Oriented Programming", tag: "Encapsulation, Inheritance & Polymorphism", status: "Core" },
    ],
  },
  {
    id: "grp-06",
    title: "Cybersecurity Specialization",
    category: "security",
    description: "Degree specialization focus covering defensive computing, protocols, and data protection.",
    skills: [
      { name: "Network Security", tag: "Firewalls, Traffic & Attack Surface Analysis", status: "Core" },
      { name: "Cryptography", tag: "Symmetric Encryption, Hashing & PKI", status: "Core" },
      { name: "Cybersecurity Fundamentals", tag: "Defensive Principles & Access Control", status: "Core" },
    ],
  },
  {
    id: "grp-07",
    title: "3D & Interactive Web",
    category: "dev",
    description: "Exploring spatial 3D graphics, WebGL pipelines, and choreography on the web.",
    skills: [
      { name: "Three.js", tag: "WebGL Scenes, Meshes & Lighting", status: "Working with" },
      { name: "React Three Fiber", tag: "Declarative R3F Component Canvas", status: "Working with" },
      { name: "GSAP", tag: "Timeline Animation Choreography", status: "Working with" },
      { name: "GLSL / Shaders", tag: "Custom Vertex & Fragment Shaders", status: "Exploring" },
    ],
  },
  {
    id: "grp-08",
    title: "Tools & AI Workflows",
    category: "tools",
    description: "Developer tooling, version control, and AI tools used to accelerate software delivery.",
    skills: [
      { name: "Git", tag: "Distributed Version Control", status: "Core" },
      { name: "GitHub", tag: "Code Hosting & Collaborative Workflows", status: "Core" },
      { name: "VS Code", tag: "Primary Development Environment", status: "Core" },
      { name: "ChatGPT", tag: "AI Assisted Problem Solving & Research", status: "Working with" },
      { name: "Gemini", tag: "Multimodal AI Workflows & Analysis", status: "Working with" },
      { name: "Cursor AI", tag: "AI Code Generation & Refactoring", status: "Working with" },
      { name: "Claude", tag: "Architecture & Code Review Workflows", status: "Working with" },
    ],
  },
];

const FILTER_BUTTONS: { label: string; value: "all" | "dev" | "cs" | "security" | "tools" }[] = [
  { label: "All", value: "all" },
  { label: "Development", value: "dev" },
  { label: "Computer science", value: "cs" },
  { label: "Cybersecurity", value: "security" },
  { label: "Tools and AI", value: "tools" },
];

export default function SkillsSection() {
  const [filter, setFilter] = useState<"all" | "dev" | "cs" | "security" | "tools">("all");
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);

  const filteredDomains =
    filter === "all"
      ? SKILL_DOMAINS
      : SKILL_DOMAINS.filter((d) => d.category === filter);

  const handleToggleDomain = (id: string) => {
    setSelectedDomainId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="skills" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionHeader label="Skills" title="Skills and tools">
          What I use across coursework, internship work and projects. <span className="text-body">Core</span> means regular use, <span className="text-body">Working with</span> means used in projects, and <span className="text-body">Exploring</span> means still learning.
        </SectionHeader>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {FILTER_BUTTONS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={filter === tab.value}
                onClick={() => setFilter(tab.value)}
              className={`min-h-11 px-4 rounded-lg text-sm transition-all cursor-pointer ${
                filter === tab.value
                  ? "bg-violet-500/15 border border-violet-400/50 text-violet-300"
                  : "bg-white/[0.03] border border-line text-body hover:border-violet-400/50 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Interactive Skill Domains Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredDomains.map((domain) => {
            const isSelected = selectedDomainId === domain.id;

            return (
              <div
                key={domain.id}
                role="button"
                tabIndex={0}
                onClick={() => handleToggleDomain(domain.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleToggleDomain(domain.id);
                  }
                }}
                aria-label={`Skill Domain ${domain.title}. Click to ${isSelected ? "collapse" : "expand"}`}
                className={`group rounded-xl border p-6 sm:p-7 flex flex-col transition-all duration-300 cursor-pointer relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-gold-400/70 ${
                  isSelected
                    ? "bg-raised border-violet-400/50 shadow-[0_10px_35px_rgba(139,92,246,0.2)]"
                    : "bg-surface/85 border-line hover:border-violet-400/50 hover:shadow-[0_10px_30px_rgba(139,92,246,0.12)] hover:-translate-y-1"
                }`}
              >
                {/* Decorative Top Gradient Line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300 ${
                    isSelected
                      ? "bg-gradient-to-r from-transparent via-violet-400 to-transparent opacity-100"
                      : "bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-40 group-hover:opacity-100"
                  }`}
                />

                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-violet-300 transition-colors">
                          {domain.title}
                        </h3>

                    <span
                      className={`whitespace-nowrap text-sm px-2 py-0.5 rounded border transition-colors ${
                        isSelected
                          ? "bg-violet-500/10 border-violet-400/50 text-violet-300"
                          : "bg-white/[0.03] border-line text-muted group-hover:text-white"
                      }`}
                    >
                      {domain.skills.length} skills
                    </span>
                  </div>

                  <p className="text-base text-muted leading-relaxed mb-5">
                    {domain.description}
                  </p>
                </div>

                {/* Skills Tag List */}
                <div className="space-y-2 pt-3 border-t border-line">
                  {domain.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="group/skill p-2.5 rounded-lg bg-white/[0.03] border border-line hover:border-violet-400/50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-base font-medium text-white transition-colors group-hover/skill:text-gold-200">
                          <TechIcon
                            name={skill.name}
                            className="h-5 w-5 shrink-0 transition-[filter] duration-300 group-hover/skill:drop-shadow-[0_0_6px_rgba(167,139,250,0.75)]"
                          />
                          <span className="min-w-0">{skill.name}</span>
                        </div>
                        <div className="text-sm text-muted">
                          {skill.tag}
                        </div>
                      </div>

                      <span
                        className={`text-xs px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                          skill.status === "Core"
                            ? "border-gold-400/40 bg-gold-400/10 text-gold-300"
                            : skill.status === "Working with"
                            ? "border-line-strong bg-white/[0.03] text-body"
                            : "border-line-strong bg-violet-500/10 text-violet-300"
                        }`}
                      >
                        {skill.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
