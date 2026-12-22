"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import AmbientBackground from "@/components/ui/AmbientBackground";
import Navbar from "@/components/ui/Navbar";
import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

type PortfolioShellProps = {
  children?: React.ReactNode;
  onReplayIntro?: () => void;
};

export default function PortfolioShell({ children, onReplayIntro }: PortfolioShellProps) {
  useEffect(() => {
    // 1. Ensure body scroll is unlocked when the portfolio shell mounts
    document.body.style.overflowY = "auto";
    document.body.style.overflowX = "hidden";

    // 2. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const animId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#030207] text-[#f5efff] font-sans selection:bg-violet-600 selection:text-white">
      {/* Persistent Low-GPU Atmosphere System */}
      <AmbientBackground />

      {/* Fixed Navigation Bar */}
      <Navbar onReplayIntro={onReplayIntro} />

      {/* Main Content Area */}
      <div className="relative z-10">
        {children ? (
          children
        ) : (
          <main id="top" className="min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center">
            {/* Stage 1 Shell Preview State */}
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/30 bg-purple-950/30 backdrop-blur-md text-purple-300 font-mono text-[11px] tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                STAGE 1 COMPLETE // PORTFOLIO SHELL &amp; SCROLL READY
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white uppercase">
                DHANESHWARAN
              </h1>

              <p className="font-mono text-xs sm:text-sm text-purple-200/80 tracking-widest uppercase">
                FULL STACK DEVELOPER
              </p>

              <p className="text-sm sm:text-base text-purple-300/70 max-w-xl mx-auto font-light leading-relaxed">
                &ldquo;Building digital experiences at the intersection of code, security and AI.&rdquo;
              </p>
            </div>
          </main>
        )}
      </div>

      {/* Minimal Clean Footer for Shell */}
      <footer className="relative z-10 border-t border-purple-500/15 bg-[#030207]/80 py-8 font-mono text-xs text-purple-400/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_6px_#a855f7]" />
            <span className="text-slate-200 font-medium">DHANESHWARAN</span>
            <span className="text-purple-600">{"//"}</span>
            <span>FULL STACK DEVELOPER</span>
          </div>

          <div className="flex items-center gap-6 text-[11px]">
            <span>&copy; {new Date().getFullYear()}</span>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-violet-300 transition-colors">
              GitHub
            </a>
            {LINKEDIN_URL ? (
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-violet-300 transition-colors">
                LinkedIn
              </a>
            ) : (
              <span className="opacity-60" title="LinkedIn profile not added yet">
                LinkedIn (not added yet)
              </span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
