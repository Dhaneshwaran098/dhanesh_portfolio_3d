"use client";

import Lenis from "lenis";
import { useEffect, useState } from "react";
import AboutSection from "@/components/ui/AboutSection";
import ContactSection from "@/components/ui/ContactSection";
import CybersecuritySection from "@/components/ui/CybersecuritySection";
import ExperienceSection from "@/components/ui/ExperienceSection";
import Footer from "@/components/ui/Footer";
import HeroSection from "@/components/ui/HeroSection";
import Navbar from "@/components/ui/Navbar";
import ProjectsSection from "@/components/ui/ProjectsSection";
import SkillsSection from "@/components/ui/SkillsSection";
import NovaAssistant from "@/components/nova/NovaAssistant";

type PortfolioPageProps = {
  onReplayIntro: () => void;
};

export default function PortfolioPage({ onReplayIntro }: PortfolioPageProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // 1. Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const animId = requestAnimationFrame(raf);

    // 2. Scroll listener for Back-to-Top visibility
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // 3. Subtle desktop-only cursor tracking (disabled on touch/reduced-motion)
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      if (isTouch || prefersReducedMotion) return;
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    if (!isTouch && !prefersReducedMotion) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    return () => {
      cancelAnimationFrame(animId);
      lenis.destroy();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#07050d] text-[#f5efff] selection:bg-cyan-500 selection:text-black font-sans relative overflow-x-hidden">
      {/* 16. Page Background Polish: Multi-layer ambient lighting pools */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        {/* Top Violet Radial Atmosphere */}
        <div className="absolute -top-[15%] left-1/2 -translate-x-1/2 w-[1000px] h-[700px] bg-gradient-to-b from-purple-900/18 via-violet-950/10 to-transparent rounded-full blur-[140px]" />
        
        {/* Mid-page drifting cyan/violet glow */}
        <div className="absolute top-[40%] -left-[10%] w-[600px] h-[600px] bg-violet-950/10 rounded-full blur-[140px] animate-glowDrift" />
        <div className="absolute top-[70%] -right-[10%] w-[700px] h-[700px] bg-purple-900/10 rounded-full blur-[160px] animate-glowDrift" style={{ animationDelay: "-7s" }} />

        {/* Global micro-grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_30%,#000_60%,transparent_100%)] opacity-70" />
      </div>

      {/* 17. Global Desktop Cursor Ambient Light */}
      {cursorPos && (
        <div
          className="fixed pointer-events-none z-[1] w-[450px] h-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-75 ease-out"
          style={{
            left: cursorPos.x,
            top: cursorPos.y,
            background: "radial-gradient(circle, rgba(168, 85, 247, 0.04) 0%, rgba(34, 211, 238, 0.02) 40%, transparent 70%)",
          }}
          aria-hidden="true"
        />
      )}

      <Navbar onReplayIntro={onReplayIntro} />

      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <CybersecuritySection />

        {/* 12. Section Continuity Line: Cybersecurity ➔ Contact */}
        <div className="max-w-4xl mx-auto my-4 px-4 flex items-center justify-center relative pointer-events-none" aria-hidden="true">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/25 to-transparent" />
          <div className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
        </div>

        <ContactSection />
      </main>

      {/* 15. Minimal Floating Back To Top Control (Stacked gracefully above NOVA launcher) */}
      <button
        type="button"
        onClick={scrollToTop}
        className={`group fixed bottom-20 right-6 sm:bottom-22 sm:right-6 z-[9998] w-10 h-10 rounded-full border border-purple-500/30 bg-[#0c0817]/90 backdrop-blur-md text-cyan-300 flex items-center justify-center cursor-pointer transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.6)] hover:border-cyan-400/80 hover:bg-purple-950/80 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] ${
          showBackToTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        title="Scroll to top"
        aria-label="Scroll back to top"
      >
        <span className="text-sm font-bold group-hover:-translate-y-0.5 transition-transform duration-200">
          ↑
        </span>
      </button>

      {/* PHASE 6 — NOVA HOLOGRAPHIC AI ASSISTANT */}
      <NovaAssistant />

      <Footer onReplayIntro={onReplayIntro} />
    </div>
  );
}
