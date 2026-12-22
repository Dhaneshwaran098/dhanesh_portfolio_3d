"use client";

import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "ABOUT", href: "#about" },
  { label: "SKILLS", href: "#skills" },
  { label: "PROJECTS", href: "#projects" },
  { label: "EXPERIENCE", href: "#experience" },
  { label: "CYBERSECURITY", href: "#cybersecurity" },
  { label: "CONTACT", href: "#contact" },
];

type NavbarProps = {
  onReplayIntro?: () => void;
};

export default function Navbar({ onReplayIntro }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolledPct = height > 0 ? (winScroll / height) * 100 : 0;
      setScrollProgress(scrolledPct);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ["about", "skills", "projects", "experience", "cybersecurity", "contact"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: "-30% 0px -50% 0px", threshold: 0.1 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  return (
    <>
      {/* 14. Scroll Progress Indicator (Desktop & Tablet) */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-400 transition-[width] duration-150 ease-out shadow-[0_0_8px_rgba(34,211,238,0.7)]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#030207]/85 backdrop-blur-md border-b border-purple-500/15 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left: Brand Name */}
          <a
            href="#top"
            className="group flex items-center gap-2.5 text-white no-underline focus:outline-none"
          >
            <div className="w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_10px_#a855f7] group-hover:scale-125 transition-transform" />
            <span className="font-mono text-sm font-semibold tracking-wider text-slate-100 group-hover:text-violet-200 transition-colors">
              DHANESHWARAN
            </span>
          </a>

          {/* Center/Right: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href.slice(1);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`relative font-mono text-xs tracking-wider transition-all duration-200 py-1 ${
                    isActive
                      ? "text-cyan-300 font-semibold drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                      : "text-slate-300/70 hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_8px_#22d3ee] animate-fadeIn" />
                  )}
                </a>
              );
            })}
          </nav>

        {/* Right: Status Indicator & Replay Trigger */}
        <div className="hidden sm:flex items-center gap-3">
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="p-1.5 rounded-full border border-purple-500/20 hover:border-violet-400 bg-purple-950/20 hover:bg-purple-900/30 text-purple-300 hover:text-white transition-all cursor-pointer"
              title="Replay 3D Hologram Intro"
              aria-label="Replay 3D Hologram Intro"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-purple-500/20 bg-purple-950/20 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </span>
            <span className="font-mono text-[10px] tracking-widest text-purple-200/90 font-medium">
              AVAILABLE FOR OPPORTUNITIES
            </span>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded border border-purple-500/30 text-purple-200 hover:text-white bg-purple-950/20 focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#030207]/95 border-b border-purple-500/20 px-6 py-6 backdrop-blur-xl flex flex-col gap-4 shadow-2xl">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="font-mono text-sm tracking-wider text-slate-200 hover:text-violet-300 py-2 border-b border-purple-900/30 flex items-center justify-between"
            >
              <span>{item.label}</span>
              <span className="text-purple-400/50 text-xs">→</span>
            </a>
          ))}
          <div className="flex items-center gap-2 pt-2 text-[10px] font-mono text-purple-300/80">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
            <span>AVAILABLE FOR OPPORTUNITIES</span>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
