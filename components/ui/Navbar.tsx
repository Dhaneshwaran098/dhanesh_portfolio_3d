"use client";

import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Cybersecurity", href: "#cybersecurity" },
  { label: "Contact", href: "#contact" },
];

type NavbarProps = {
  onReplayIntro?: () => void;
};

export default function Navbar({ onReplayIntro }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      // Written straight to the bar: a state update here would re-render the header on every scroll event
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${height > 0 ? winScroll / height : 0})`;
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
        // A single line across the screen, so exactly one section is current, however tall it is
        { rootMargin: "-40% 0px -60% 0px" }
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
      {/* Scroll progress */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div ref={progressRef} className="h-full origin-left bg-gradient-to-r from-violet-500 to-gold-400" style={{ transform: "scaleX(0)" }} />
      </div>

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-ink/85 backdrop-blur-md border-b border-line py-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left: Brand Name */}
          <a
            href="#top"
            className="group flex items-center gap-2.5 text-white no-underline"
          >
            <div className="w-2 h-2 rounded-full bg-violet-400 group-hover:scale-125 transition-transform" />
            <span className="text-sm font-semibold tracking-wider text-white group-hover:text-violet-300 transition-colors">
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
                  className={`relative text-sm transition-all duration-200 py-1 ${
                    isActive
                      ? "text-white font-medium"
                      : "text-muted hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-400 to-transparent animate-fadeIn" />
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
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line hover:border-violet-400/50 bg-white/[0.03] hover:bg-white/[0.07] text-body hover:text-white transition-all cursor-pointer"
              title="Replay 3D Hologram Intro"
              aria-label="Replay 3D Hologram Intro"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-line bg-white/[0.03] backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-400" />
            </span>
            <span className="text-sm text-body">
              Available for opportunities
            </span>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden flex h-11 w-11 items-center justify-center rounded-lg border border-line text-body hover:text-white bg-white/[0.03]"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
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
        <div className="lg:hidden bg-ink/95 border-b border-line px-6 py-6 backdrop-blur-xl flex flex-col gap-4 shadow-2xl">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-base text-white hover:text-violet-300 py-2 border-b border-line flex items-center justify-between"
            >
              <span>{item.label}</span>
              <span className="text-muted text-xs">→</span>
            </a>
          ))}
          <div className="flex items-center gap-2 pt-2 text-sm text-body">
            <span className="w-2 h-2 rounded-full bg-gold-400" />
            <span>Available for opportunities</span>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
