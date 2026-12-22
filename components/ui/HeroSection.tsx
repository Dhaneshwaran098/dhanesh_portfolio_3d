"use client";

import { useEffect, useState } from "react";

// Configurable LeetCode problem solve count for easy updating
const LEETCODE_SOLVED_COUNT = "24+";

export default function HeroSection() {
  const [typedText, setTypedText] = useState("");
  const fullText = "Computer Science and Cyber Security student focused on building modern full-stack applications, exploring 3D web experiences, and developing practical software with security in mind.";

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, index));
      index += 1;
      if (index > fullText.length) {
        clearInterval(interval);
      }
    }, 24);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="top" className="relative min-h-screen pt-32 pb-20 flex flex-col justify-center overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[450px] bg-gradient-to-b from-purple-600/15 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Cyber Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Top HUD Telemetry */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-950/40 backdrop-blur-md mb-8 text-purple-300 font-mono text-[11px] tracking-widest flex-wrap">
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse" />
          <span>CSE (CYBER SECURITY)</span>
          <span className="text-purple-500">·</span>
          <span className="text-purple-300">RAJALAKSHMI ENGINEERING COLLEGE</span>
          <span className="text-purple-500">·</span>
          <span className="text-cyan-300">BATCH OF 2028</span>
        </div>

        {/* Main Name & Titles */}
        <div className="space-y-4 max-w-4xl">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white uppercase leading-[0.95] drop-shadow-[0_0_35px_rgba(168,85,247,0.35)]">
            DHANESH<br />
            <span className="bg-gradient-to-r from-purple-200 via-[#ecd0a0] to-[#e2b065] bg-clip-text text-transparent">
              WARAN
            </span>
          </h1>

          <p className="font-mono text-base sm:text-xl text-purple-200/90 font-medium tracking-wide flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-cyan-400">&gt;</span>
            <span>FULL STACK DEVELOPER</span>
            <span className="text-purple-500">/</span>
            <span className="text-purple-300">SOFTWARE DEVELOPER</span>
            <span className="text-purple-500">/</span>
            <span className="text-pink-300">CYBER SECURITY ENTHUSIAST</span>
          </p>

          <p className="text-sm sm:text-base text-purple-300/80 font-mono font-light tracking-wide max-w-2xl">
            &ldquo;Building digital experiences at the intersection of code, security and AI.&rdquo;
          </p>
        </div>

        {/* Interactive Terminal Bio Card */}
        <div className="mt-8 max-w-3xl rounded-lg border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-xl p-5 sm:p-6 shadow-[0_15px_40px_rgba(0,0,0,0.6)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/80 to-transparent" />
          
          {/* Terminal Top Bar */}
          <div className="flex items-center justify-between border-b border-purple-900/40 pb-3 mb-4 font-mono text-[11px] text-purple-400/80">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/70 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/70 inline-block" />
              <span className="ml-2 text-purple-300">bash — dhanesh@core-sys:~</span>
            </div>
            <span className="hidden sm:inline text-[10px] text-purple-500">UTF-8 // STATUS: ACTIVE</span>
          </div>

          <p className="font-mono text-sm sm:text-base text-purple-100/90 leading-relaxed min-h-[52px]">
            <span className="text-cyan-400 font-semibold">$ cat mission.log</span>
            <br />
            {typedText}
            <span className="inline-block w-2 h-4 bg-cyan-400 ml-1 translate-y-0.5 animate-pulse" />
          </p>

          <div className="mt-5 pt-4 border-t border-purple-900/30 flex flex-wrap gap-2 text-xs font-mono">
            {["Python", "C", "JavaScript", "Node.js", "Express.js", "Flask", "MySQL", "PostgreSQL", "SQLite", "Three.js / R3F", "GSAP", "Git"].map((tech) => (
              <span key={tech} className="px-2.5 py-1 rounded bg-purple-950/60 border border-purple-500/20 text-purple-300">
                #{tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#projects"
            className="px-7 py-3.5 rounded border border-cyan-400/80 bg-gradient-to-r from-cyan-950/70 via-purple-950/60 to-cyan-950/70 hover:from-cyan-900/80 hover:to-purple-900/80 text-cyan-200 hover:text-white font-mono text-xs font-bold tracking-widest uppercase transition-all shadow-[0_0_25px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] flex items-center gap-2 group cursor-pointer"
          >
            <span>EXPLORE SYSTEM MODULES</span>
            <svg className="w-4 h-4 text-cyan-400 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </a>

          <a
            href="#contact"
            className="px-6 py-3.5 rounded border border-purple-500/40 hover:border-purple-400 bg-purple-950/30 hover:bg-purple-900/40 text-purple-200 hover:text-white font-mono text-xs font-bold tracking-widest uppercase transition-all shadow-[0_0_15px_rgba(168,85,247,0.15)] cursor-pointer"
          >
            GET IN TOUCH
          </a>
        </div>

        {/* Real Metrics & Educational Status Grid */}
        <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl">
          {[
            { metric: "2024–2028", label: "B.E. CSE (CYBER SECURITY)", desc: "Rajalakshmi Engineering College" },
            { metric: "7.9 CGPA", label: "ACADEMIC RECORD", desc: "2nd year completed" },
            { metric: "INTERN", label: "ALTRUISTY INNOVATION", desc: "Full stack student portal development" },
            { metric: LEETCODE_SOLVED_COUNT, label: "LEETCODE PROBLEMS", desc: "Active problem solving & DSA" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-lg border border-purple-500/20 bg-purple-950/20 backdrop-blur-md hover:border-purple-500/40 transition-colors"
            >
              <div className="font-mono text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300">
                {stat.metric}
              </div>
              <div className="font-mono text-xs font-bold tracking-wider text-purple-200 mt-1">
                {stat.label}
              </div>
              <div className="text-[11px] text-purple-400/70 mt-0.5">
                {stat.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
