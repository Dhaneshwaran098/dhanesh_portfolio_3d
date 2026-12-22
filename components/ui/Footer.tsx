"use client";

import { useEffect, useRef, useState } from "react";
import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

type FooterProps = {
  onReplayIntro: () => void;
};

export default function Footer({ onReplayIntro }: FooterProps) {
  const [time, setTime] = useState("");
  const [revealed, setRevealed] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toUTCString().slice(17, 25) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="border-t border-purple-500/20 bg-[#06040b] py-14 relative z-10 font-mono text-xs text-purple-400/70 overflow-hidden"
    >
      {/* 8. Footer Technical Background: faint grid & technical pattern */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.025)_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none opacity-60"
        aria-hidden="true"
      />

      {/* 9. Footer Ambient Glow: soft radial breathing glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[650px] h-[250px] bg-gradient-to-t from-violet-900/12 via-purple-950/8 to-transparent rounded-full blur-[100px] pointer-events-none animate-footerBreathe"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* 1. Footer Label & Core Identity */}
        <div
          className={`flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left transition-all duration-700 ${
            revealed ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-4 blur-[3px]"
          }`}
        >
          <div className="flex items-center gap-2.5 text-purple-200 group cursor-default">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] group-hover:scale-125 transition-transform" />
            <span className="font-bold tracking-wider text-slate-100 group-hover:text-white transition-colors">
              DHANESHWARAN
            </span>
            <span className="text-purple-600 font-normal">{"//"}</span>
            <span className="text-purple-400/80 text-[11px] tracking-widest">
              CORE.SYS v5.0
            </span>
          </div>
          <span className="hidden sm:inline text-purple-800">|</span>
          <div className="text-purple-400/60 text-[11px]">
            © {new Date().getFullYear()} ALL RIGHTS RESERVED.
          </div>
        </div>

        {/* 2 & 3. Navigation, Replay, Time, and Top Action */}
        <div
          className={`flex flex-wrap items-center justify-center gap-6 text-[11px] transition-all duration-700 delay-150 ${
            revealed ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-4 blur-[3px]"
          }`}
        >
          {/* Real-time UTC Telemetry */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-950/30 border border-purple-500/20 text-cyan-300 font-bold tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>{time}</span>
          </div>

          {/* Replay 3D Hologram Trigger */}
          <button
            type="button"
            onClick={onReplayIntro}
            className="group relative text-purple-300 hover:text-cyan-300 transition-colors cursor-pointer py-1 flex items-center gap-1.5"
          >
            <span className="text-xs group-hover:rotate-180 transition-transform duration-500">↻</span>
            <span>REPLAY 3D HOLOGRAM</span>
            <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-300 shadow-[0_0_6px_#22d3ee]" />
          </button>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative p-1.5 rounded-md border border-purple-500/20 bg-purple-950/20 hover:border-cyan-400/50 hover:bg-purple-900/30 text-purple-300 hover:text-white transition-all hover:scale-105 hover:-translate-y-0.5"
              title="GitHub Profile"
            >
              <span>GitHub</span>
              <span className="absolute bottom-0 left-1 right-1 h-[1px] bg-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-200" />
            </a>

            {LINKEDIN_URL ? (
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative p-1.5 rounded-md border border-purple-500/20 bg-purple-950/20 hover:border-cyan-400/50 hover:bg-purple-900/30 text-purple-300 hover:text-white transition-all hover:scale-105 hover:-translate-y-0.5"
                title="LinkedIn Profile"
              >
                <span>LinkedIn</span>
                <span className="absolute bottom-0 left-1 right-1 h-[1px] bg-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-center duration-200" />
              </a>
            ) : (
              <span className="p-1.5 opacity-60" title="LinkedIn profile not added yet">
                LinkedIn (not added yet)
              </span>
            )}
          </div>

          {/* Back to Top Quick Action */}
          <a
            href="#top"
            className="group px-3 py-1.5 rounded border border-purple-500/30 hover:border-cyan-400/60 bg-purple-950/30 hover:bg-purple-900/40 text-purple-300 hover:text-white transition-all hover:-translate-y-0.5 hover:shadow-[0_0_12px_rgba(34,211,238,0.25)] flex items-center gap-1"
          >
            <span>TOP</span>
            <span className="text-cyan-400 group-hover:-translate-y-0.5 transition-transform duration-200">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

