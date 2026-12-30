"use client";

import { useEffect, useState } from "react";
import NovaAssistant from "@/components/nova/NovaAssistant";
import AboutSection from "@/components/ui/AboutSection";
import ContactSection from "@/components/ui/ContactSection";
import CursorGlow from "@/components/ui/CursorGlow";
import CybersecuritySection from "@/components/ui/CybersecuritySection";
import ExperienceSection from "@/components/ui/ExperienceSection";
import Footer from "@/components/ui/Footer";
import HeroSection from "@/components/ui/HeroSection";
import Navbar from "@/components/ui/Navbar";
import ProjectsSection from "@/components/ui/ProjectsSection";
import SkillsSection from "@/components/ui/SkillsSection";
import { useSmoothScroll } from "@/components/ui/useSmoothScroll";

type PortfolioPageProps = {
  onReplayIntro?: () => void;
  smoothScroll: boolean;
};

export default function PortfolioPage({ onReplayIntro, smoothScroll }: PortfolioPageProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  useSmoothScroll(smoothScroll);

  useEffect(() => {
    // React skips the render when the value has not changed
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // No behavior given: the page's CSS decides, which is smooth unless the visitor prefers reduced motion
  const scrollToTop = () => window.scrollTo({ top: 0 });

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink font-sans text-foreground selection:bg-violet-600 selection:text-white">
      {/* One soft violet light from above; the rest of the page stays black */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-[15%] left-1/2 h-[700px] w-[1000px] -translate-x-1/2 rounded-full bg-violet-950/10 blur-[140px]" />
      </div>
      <CursorGlow />

      <Navbar onReplayIntro={onReplayIntro} />

      <main>
        <HeroSection live={smoothScroll} />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <CybersecuritySection />
        <ContactSection />
      </main>

      {/* Back to top, stacked above the NOVA launcher */}
      <button
        type="button"
        onClick={scrollToTop}
        className={`fixed bottom-24 right-6 z-[9998] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-raised text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-400 ${
          showBackToTop ? "visible opacity-100 translate-y-0" : "invisible opacity-0 translate-y-4"
        }`}
        aria-label="Scroll back to top"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19V5m0 0l-6 6m6-6l6 6" />
        </svg>
      </button>

      <NovaAssistant />

      <Footer onReplayIntro={onReplayIntro} />
    </div>
  );
}
