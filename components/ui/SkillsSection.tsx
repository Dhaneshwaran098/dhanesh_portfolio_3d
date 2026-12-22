"use client";

import { useState } from "react";

export type SkillStatus = "CORE" | "WORKING WITH" | "EXPLORING";

export type SkillItem = {
  name: string;
  tag: string;
  status: SkillStatus;
};

export type SkillDomain = {
  id: string;
  code: string;
  title: string;
  icon: string;
  category: "all" | "dev" | "cs" | "security" | "tools";
  description: string;
  skills: SkillItem[];
};

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: "grp-01",
    code: "GROUP 01 // PROGRAMMING",
    title: "Programming Languages",
    icon: "💻",
    category: "dev",
    description: "Core programming languages utilized for software logic, algorithmic problem solving, and backend services.",
    skills: [
      { name: "Python", tag: "Backend, Scripting & Algorithms", status: "CORE" },
      { name: "C", tag: "Low-level Systems & Core CS", status: "CORE" },
      { name: "JavaScript", tag: "ES6+, Async & Client/Server Logic", status: "CORE" },
    ],
  },
  {
    id: "grp-02",
    code: "GROUP 02 // FRONTEND",
    title: "Frontend Development",
    icon: "⚡",
    category: "dev",
    description: "Building responsive, accessible, and structured modern web user interfaces.",
    skills: [
      { name: "HTML", tag: "Semantic Markup & Accessibility", status: "CORE" },
      { name: "CSS", tag: "Responsive Layouts, Flexbox & Grid", status: "CORE" },
      { name: "JavaScript", tag: "DOM Manipulation & Client State", status: "CORE" },
    ],
  },
  {
    id: "grp-03",
    code: "GROUP 03 // BACKEND",
    title: "Backend Development",
    icon: "⚙️",
    category: "dev",
    description: "Developing RESTful API services, server routing, and server-side application logic.",
    skills: [
      { name: "Node.js", tag: "Asynchronous JavaScript Runtime", status: "WORKING WITH" },
      { name: "Express.js", tag: "REST APIs & Middleware Routing", status: "WORKING WITH" },
    ],
  },
  {
    id: "grp-04",
    code: "GROUP 04 // DATABASES",
    title: "Database Management",
    icon: "🗄️",
    category: "dev",
    description: "Designing relational schemas, executing queries, and persistent storage management.",
    skills: [
      { name: "MySQL", tag: "Relational Tables & SQL Queries", status: "WORKING WITH" },
      { name: "PostgreSQL", tag: "ACID Transactions & Data Integrity", status: "WORKING WITH" },
      { name: "SQLite", tag: "Lightweight Embedded Database", status: "WORKING WITH" },
    ],
  },
  {
    id: "grp-05",
    code: "GROUP 05 // CORE CS",
    title: "Core Computer Science",
    icon: "📐",
    category: "cs",
    description: "Undergraduate computer science foundations ensuring structured algorithmic reasoning.",
    skills: [
      { name: "Data Structures & Algorithms", tag: "Trees, Graphs, Sorting & Complexity", status: "CORE" },
      { name: "DBMS", tag: "Relational Modeling & Normalization", status: "CORE" },
      { name: "Operating Systems", tag: "Processes, Memory Management & Concurrency", status: "CORE" },
      { name: "Computer Networks", tag: "TCP/IP, OSI Layers & Protocol Routing", status: "CORE" },
      { name: "Object-Oriented Programming", tag: "Encapsulation, Inheritance & Polymorphism", status: "CORE" },
    ],
  },
  {
    id: "grp-06",
    code: "GROUP 06 // CYBERSECURITY",
    title: "Cybersecurity Specialization",
    icon: "🛡️",
    category: "security",
    description: "Degree specialization focus covering defensive computing, protocols, and data protection.",
    skills: [
      { name: "Network Security", tag: "Firewalls, Traffic & Attack Surface Analysis", status: "CORE" },
      { name: "Cryptography", tag: "Symmetric Encryption, Hashing & PKI", status: "CORE" },
      { name: "Cybersecurity Fundamentals", tag: "Defensive Principles & Access Control", status: "CORE" },
    ],
  },
  {
    id: "grp-07",
    code: "GROUP 07 // 3D & INTERACTIVE",
    title: "3D & Interactive Web",
    icon: "🪐",
    category: "dev",
    description: "Exploring spatial 3D graphics, WebGL pipelines, and choreography on the web.",
    skills: [
      { name: "Three.js", tag: "WebGL Scenes, Meshes & Lighting", status: "WORKING WITH" },
      { name: "React Three Fiber", tag: "Declarative R3F Component Canvas", status: "WORKING WITH" },
      { name: "GSAP", tag: "Timeline Animation Choreography", status: "WORKING WITH" },
      { name: "GLSL / Shaders", tag: "Custom Vertex & Fragment Shaders", status: "EXPLORING" },
    ],
  },
  {
    id: "grp-08",
    code: "GROUP 08 // TOOLS & AI",
    title: "Tools & AI Workflows",
    icon: "🛠️",
    category: "tools",
    description: "Developer tooling, version control, and AI tools used to accelerate software delivery.",
    skills: [
      { name: "Git", tag: "Distributed Version Control", status: "CORE" },
      { name: "GitHub", tag: "Code Hosting & Collaborative Workflows", status: "CORE" },
      { name: "VS Code", tag: "Primary Development Environment", status: "CORE" },
      { name: "ChatGPT", tag: "AI Assisted Problem Solving & Research", status: "WORKING WITH" },
      { name: "Gemini", tag: "Multimodal AI Workflows & Analysis", status: "WORKING WITH" },
      { name: "Cursor AI", tag: "AI Code Generation & Refactoring", status: "WORKING WITH" },
      { name: "Claude", tag: "Architecture & Code Review Workflows", status: "WORKING WITH" },
    ],
  },
];

const FILTER_BUTTONS: { label: string; value: "all" | "dev" | "cs" | "security" | "tools" }[] = [
  { label: "ALL GROUPS (8)", value: "all" },
  { label: "DEVELOPMENT", value: "dev" },
  { label: "COMPUTER SCIENCE", value: "cs" },
  { label: "CYBERSECURITY", value: "security" },
  { label: "TOOLS & AI", value: "tools" },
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
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-purple-500/20 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2">
              <span className="text-purple-400">02 //</span> TECHNICAL MATRIX
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              SKILLS &amp; PROFICIENCIES
            </h2>
          </div>
          <div className="mt-4 md:mt-0 font-mono text-xs space-y-1.5 max-w-md">
            <p className="text-purple-300/80">
              Categorized technical capabilities actively practiced across undergraduate coursework, internship work, and real projects.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px]">
              <span className="px-2 py-0.5 rounded border border-cyan-400/40 bg-cyan-950/40 text-cyan-300">
                CORE
              </span>
              <span className="px-2 py-0.5 rounded border border-purple-400/40 bg-purple-950/40 text-purple-200">
                WORKING WITH
              </span>
              <span className="px-2 py-0.5 rounded border border-pink-400/40 bg-pink-950/40 text-pink-300">
                EXPLORING
              </span>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {FILTER_BUTTONS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`px-4 py-2 rounded-lg font-mono text-xs tracking-wider transition-all cursor-pointer ${
                filter === tab.value
                  ? "bg-cyan-500/20 border border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-purple-950/30 border border-purple-500/20 text-purple-300 hover:border-purple-500/40 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Interactive Skill Domains Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 max-w-6xl">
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
                className={`group rounded-xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 cursor-pointer relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-400/60 ${
                  isSelected
                    ? "bg-[#110b22] border-cyan-400/80 shadow-[0_10px_35px_rgba(6,182,212,0.2)]"
                    : "bg-[#0c0817]/85 border-purple-500/30 hover:border-purple-400/60 hover:shadow-[0_10px_30px_rgba(168,85,247,0.12)] hover:-translate-y-1"
                }`}
              >
                {/* Decorative Top Gradient Line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300 ${
                    isSelected
                      ? "bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-100"
                      : "bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-40 group-hover:opacity-100"
                  }`}
                />

                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{domain.icon}</span>
                      <div>
                        <span className="font-mono text-[10px] text-cyan-400 tracking-wider block">
                          {domain.code}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                          {domain.title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border transition-colors ${
                        isSelected
                          ? "bg-cyan-950/60 border-cyan-400/60 text-cyan-300"
                          : "bg-purple-950/40 border-purple-500/30 text-purple-400 group-hover:text-purple-200"
                      }`}
                    >
                      {isSelected ? "EXPANDED ▲" : `${domain.skills.length} ITEMS ▼`}
                    </span>
                  </div>

                  <p className="text-xs text-purple-200/70 leading-relaxed mb-5 font-mono">
                    {domain.description}
                  </p>
                </div>

                {/* Skills Tag List */}
                <div className="space-y-2 pt-3 border-t border-purple-900/40">
                  {domain.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="p-2.5 rounded-lg bg-purple-950/40 border border-purple-500/20 hover:border-cyan-400/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-semibold text-purple-100 truncate">
                          {skill.name}
                        </div>
                        <div className="text-[10px] font-mono text-purple-300/60 truncate">
                          {skill.tag}
                        </div>
                      </div>

                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                          skill.status === "CORE"
                            ? "border-cyan-400/40 bg-cyan-950/50 text-cyan-300"
                            : skill.status === "WORKING WITH"
                            ? "border-purple-400/40 bg-purple-950/50 text-purple-200"
                            : "border-pink-400/40 bg-pink-950/50 text-pink-300"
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
