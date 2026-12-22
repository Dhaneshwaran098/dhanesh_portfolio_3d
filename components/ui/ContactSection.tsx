"use client";

import { useEffect, useRef, useState } from "react";
import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

function HudCorners({ color = "purple" }: { color?: "purple" | "cyan" }) {
  const borderColor = color === "cyan" ? "border-cyan-400/50" : "border-purple-400/40";
  return (
    <>
      <div className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${borderColor} pointer-events-none rounded-tl-sm transition-colors`} />
      <div className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${borderColor} pointer-events-none rounded-tr-sm transition-colors`} />
      <div className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${borderColor} pointer-events-none rounded-bl-sm transition-colors`} />
      <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${borderColor} pointer-events-none rounded-br-sm transition-colors`} />
    </>
  );
}

function CommunicationSignalHud() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-purple-500/25 bg-purple-950/20 backdrop-blur-sm relative overflow-hidden font-mono">
      {/* SVG Signal Telemetry Visual */}
      <div className="relative w-14 h-14 shrink-0 flex items-center justify-center" aria-hidden="true">
        {/* Outer Ring */}
        <svg className="absolute inset-0 w-full h-full animate-signalSpin text-purple-400/40" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 4 2 4" />
          <circle cx="50" cy="6" r="2.5" fill="#22d3ee" />
          <circle cx="50" cy="94" r="2" fill="#c084fc" />
        </svg>

        {/* Inner Counter-Rotating Ring */}
        <svg className="absolute inset-1.5 w-[44px] h-[44px] animate-signalSpinReverse text-cyan-400/40" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="10 5" />
          <circle cx="90" cy="50" r="2" fill="#22d3ee" />
        </svg>

        {/* Central Pulsing Beacon Core */}
        <div className="relative w-3.5 h-3.5 rounded-full bg-cyan-400/30 border border-cyan-400 flex items-center justify-center animate-signalOrbPulse">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]" />
        </div>
      </div>

      {/* Signal Telemetry Readout */}
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center justify-between text-[10px] text-purple-300/80 mb-1">
          <span className="text-cyan-300 font-bold tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            COMMUNICATION SIGNAL
          </span>
          <span className="text-[9px] text-purple-400/60 font-mono">TLS v1.3 // ACTIVE</span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[9px] text-purple-200/60">
          <div>BAND: <span className="text-purple-300 font-semibold">2.45 GHz OPTICAL</span></div>
          <div>STATUS: <span className="text-emerald-400 font-semibold">RX/TX READY</span></div>
        </div>
      </div>
    </div>
  );
}

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  // The draft was handed to the visitor's email app. Whether it gets sent is not known here.
  const [draftOpened, setDraftOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Card Mouse Tilt & Spotlight Ref
  const [leftCardMouse, setLeftCardMouse] = useState<{ x: number; y: number } | null>(null);
  const [leftCardTilt, setLeftCardTilt] = useState({ x: 0, y: 0 });
  const [rightCardMouse, setRightCardMouse] = useState<{ x: number; y: number } | null>(null);
  const [rightCardTilt, setRightCardTilt] = useState({ x: 0, y: 0 });

  const emailAddress = "dhanesh.dev.tech@gmail.com";

  useEffect(() => {
    const el = sectionRef.current;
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

  const handleCardMouseMove = (
    e: React.MouseEvent<HTMLDivElement>,
    setMouse: (val: { x: number; y: number } | null) => void,
    setTilt: (val: { x: number; y: number }) => void
  ) => {
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMouse({ x, y });
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = Math.max(-2, Math.min(2, ((y - centerY) / centerY) * -2));
    const tiltY = Math.max(-2, Math.min(2, ((x - centerX) / centerX) * 2));
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleCardMouseLeave = (
    setMouse: (val: { x: number; y: number } | null) => void,
    setTilt: (val: { x: number; y: number }) => void
  ) => {
    setMouse(null);
    setTilt({ x: 0, y: 0 });
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const openEmailDraft = () => {
    const name = formState.name.trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${formState.message.trim()}\n\n${name}\n${formState.email.trim()}`.replace(/\r?\n/g, "\r\n");
    window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openEmailDraft();
    setDraftOpened(true);
  };

  return (
    <section ref={sectionRef} id="contact" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-purple-500/20 pb-8 transition-all duration-700 ${
            revealed ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-6 blur-[4px]"
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2">
              <span className="text-purple-400">06 //</span> TRANSMISSION
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              GET IN TOUCH
            </h2>
          </div>
          <p className="font-mono text-xs text-purple-300/70 max-w-md mt-4 md:mt-0">
            Open for full-stack developer opportunities, software internships, and technical collaborations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Transmission Channels Column */}
          <div
            className={`space-y-6 transition-all duration-700 delay-150 ${
              revealed ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-6 blur-[4px]"
            }`}
          >
            {/* Direct Contact Main Card */}
            <div
              onMouseMove={(e) => handleCardMouseMove(e, setLeftCardMouse, setLeftCardTilt)}
              onMouseLeave={() => handleCardMouseLeave(setLeftCardMouse, setLeftCardTilt)}
              style={{
                transform: `perspective(1000px) rotateX(${leftCardTilt.x}deg) rotateY(${leftCardTilt.y}deg)`,
                transition: "transform 200ms ease-out, box-shadow 300ms ease",
              }}
              className="rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-8 space-y-6 relative overflow-hidden group hover:border-purple-400/50 hover:shadow-[0_8px_30px_rgba(168,85,247,0.12)] hover:-translate-y-0.5"
            >
              <HudCorners color="purple" />

              {/* Internal Cursor Spotlight */}
              {leftCardMouse && (
                <div
                  className="pointer-events-none absolute -inset-px transition-opacity duration-300 opacity-100"
                  style={{
                    background: `radial-gradient(350px circle at ${leftCardMouse.x}px ${leftCardMouse.y}px, rgba(168, 85, 247, 0.09), transparent 80%)`,
                  }}
                />
              )}

              {/* One-time entry light sweep */}
              {revealed && (
                <div className="absolute inset-y-0 -inset-x-full w-[200%] bg-gradient-to-r from-transparent via-purple-400/10 to-transparent pointer-events-none animate-sweepLight" />
              )}

              <h3 className="text-xl font-bold text-white font-mono flex items-center gap-2.5 relative z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
                DIRECT CONTACT CHANNELS
              </h3>

              <p className="text-sm text-purple-200/80 leading-relaxed font-sans relative z-10">
                Feel free to reach out via direct email or connect through professional developer profiles.
              </p>

              {/* Copy Email Button Card */}
              <div className="p-4 rounded-lg bg-purple-950/40 border border-purple-500/30 flex items-center justify-between gap-4 relative z-10 hover:border-cyan-400/40 transition-colors">
                <div className="font-mono text-xs sm:text-sm text-cyan-200 truncate select-all">
                  {emailAddress}
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="group px-3.5 py-1.5 rounded bg-purple-900/60 hover:bg-purple-800/80 border border-purple-400/50 text-purple-100 font-mono text-xs tracking-wider transition-all whitespace-nowrap active:scale-95 cursor-pointer shadow-[0_0_12px_rgba(168,85,247,0.2)] hover:shadow-[0_0_18px_rgba(168,85,247,0.4)] hover:-translate-y-0.5 flex items-center gap-1.5"
                >
                  <span>{copied ? "COPIED! ✓" : "COPY EMAIL"}</span>
                  <span className="text-[10px] text-purple-300 group-hover:translate-x-0.5 transition-transform">📋</span>
                </button>
              </div>

              {/* Social / Direct Link Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 relative z-10">
                <a
                  href={`mailto:${emailAddress}`}
                  className="p-3.5 rounded-lg border border-purple-500/20 bg-purple-950/20 hover:border-cyan-400/60 hover:bg-purple-950/40 transition-all text-center group relative overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                >
                  <div className="text-lg mb-1 group-hover:scale-110 transition-transform">✉️</div>
                  <div className="font-mono text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                    Email
                  </div>
                  <div className="font-mono text-[9px] text-purple-400/60 truncate">
                    dhanesh.dev.tech
                  </div>
                  <div className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </a>

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-lg border border-purple-500/20 bg-purple-950/20 hover:border-cyan-400/60 hover:bg-purple-950/40 transition-all text-center group relative overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                >
                  <div className="text-lg mb-1 group-hover:scale-110 transition-transform">⌨️</div>
                  <div className="font-mono text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                    GitHub
                  </div>
                  <div className="font-mono text-[9px] text-purple-400/60 truncate">
                    {GITHUB_URL.replace("https://github.com/", "")}
                  </div>
                  <div className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </a>

                {LINKEDIN_URL ? (
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-lg border border-purple-500/20 bg-purple-950/20 hover:border-cyan-400/60 hover:bg-purple-950/40 transition-all text-center group relative overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                  >
                    <div className="text-lg mb-1 group-hover:scale-110 transition-transform">💼</div>
                    <div className="font-mono text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                      LinkedIn
                    </div>
                    <div className="font-mono text-[9px] text-purple-400/60 truncate">
                      {LINKEDIN_URL.replace("https://", "")}
                    </div>
                    <div className="absolute bottom-0 left-2 right-2 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                  </a>
                ) : (
                  <div className="p-3.5 rounded-lg border border-dashed border-purple-500/20 text-center opacity-60">
                    <div className="text-lg mb-1">💼</div>
                    <div className="font-mono text-xs font-bold text-white">LinkedIn</div>
                    <div className="font-mono text-[9px] text-purple-300/80">Not added yet</div>
                  </div>
                )}
              </div>
            </div>

            {/* Technical Communication Signal HUD Telemetry */}
            <CommunicationSignalHud />

            {/* Availability Status Card */}
            <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 backdrop-blur-md p-5 font-mono text-xs flex items-center gap-4 relative overflow-hidden hover:border-emerald-500/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-center text-emerald-300 text-lg shadow-[0_0_15px_rgba(52,211,153,0.3)] shrink-0">
                🟢
              </div>
              <div>
                <span className="font-bold text-emerald-300 block mb-0.5">
                  CURRENT STATUS: OPEN FOR ROLES
                </span>
                <span className="text-[11px] text-purple-200/70">
                  Targeting Full Stack &amp; Software Developer positions.
                </span>
              </div>
            </div>
          </div>

          {/* Terminal Contact Form */}
          <div
            className={`transition-all duration-700 delay-300 ${
              revealed ? "opacity-100 translate-y-0 blur-0" : "opacity-0 translate-y-6 blur-[4px]"
            }`}
          >
            <div
              onMouseMove={(e) => handleCardMouseMove(e, setRightCardMouse, setRightCardTilt)}
              onMouseLeave={() => handleCardMouseLeave(setRightCardMouse, setRightCardTilt)}
              style={{
                transform: `perspective(1000px) rotateX(${rightCardTilt.x}deg) rotateY(${rightCardTilt.y}deg)`,
                transition: "transform 200ms ease-out, box-shadow 300ms ease",
              }}
              className="rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-8 relative overflow-hidden group hover:border-purple-400/50 hover:shadow-[0_8px_30px_rgba(168,85,247,0.12)] hover:-translate-y-0.5"
            >
              <HudCorners color="purple" />

              {/* Internal Cursor Spotlight */}
              {rightCardMouse && (
                <div
                  className="pointer-events-none absolute -inset-px transition-opacity duration-300 opacity-100"
                  style={{
                    background: `radial-gradient(350px circle at ${rightCardMouse.x}px ${rightCardMouse.y}px, rgba(34, 211, 238, 0.08), transparent 80%)`,
                  }}
                />
              )}

              {/* One-time entry light sweep */}
              {revealed && (
                <div className="absolute inset-y-0 -inset-x-full w-[200%] bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent pointer-events-none animate-sweepLight" />
              )}

              <div className="flex items-center justify-between border-b border-purple-900/40 pb-3 mb-6 font-mono text-[11px] text-purple-400/80 relative z-10">
                <span className="text-cyan-300 font-semibold flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  {"//"} TERMINAL MESSAGE DISPATCH
                </span>
                <span className="text-purple-400 font-bold">READY</span>
              </div>

              {draftOpened ? (
                <div role="status" className="p-8 text-center space-y-4 font-mono relative z-10 animate-fadeIn">
                  <div className="w-14 h-14 rounded-full bg-cyan-950/60 border border-cyan-400/60 flex items-center justify-center mx-auto text-2xl shadow-[0_0_25px_rgba(34,211,238,0.3)]">
                    ✉️
                  </div>
                  <h4 className="text-lg font-bold text-white tracking-wide">
                    FINISH IN YOUR EMAIL APP
                  </h4>
                  <p className="text-xs text-purple-200/80 leading-relaxed max-w-sm mx-auto">
                    Your message isn&apos;t sent yet. A draft should have opened in your email app; press send there to deliver it.
                  </p>
                  <p className="text-xs text-purple-200/80 leading-relaxed max-w-sm mx-auto">
                    Nothing opened? Email <span className="text-cyan-300 select-all">{emailAddress}</span> directly.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs">
                    <button
                      type="button"
                      onClick={openEmailDraft}
                      className="px-4 py-2.5 rounded border border-cyan-400/60 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-200 hover:text-white font-bold transition-colors cursor-pointer"
                    >
                      OPEN DRAFT AGAIN
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftOpened(false)}
                      className="px-4 py-2.5 rounded border border-purple-500/40 bg-purple-950/40 hover:bg-purple-900/50 text-purple-200 hover:text-white transition-colors cursor-pointer"
                    >
                      EDIT MESSAGE
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs relative z-10">
                  <div>
                    <label htmlFor="name" className="block text-purple-300 mb-1.5 font-medium">
                      &gt; SENDER NAME / IDENTIFIER:
                    </label>
                    <input
                      id="name"
                      required
                      maxLength={100}
                      type="text"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="Enter your name..."
                      className="w-full px-4 py-3 rounded bg-purple-950/40 border border-purple-500/30 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.2)] focus:outline-none text-purple-100 placeholder:text-purple-500/50 transition-all font-sans text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-purple-300 mb-1.5 font-medium">
                      &gt; RETURN EMAIL:
                    </label>
                    <input
                      id="email"
                      required
                      type="email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="you@domain.com"
                      className="w-full px-4 py-3 rounded bg-purple-950/40 border border-purple-500/30 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.2)] focus:outline-none text-purple-100 placeholder:text-purple-500/50 transition-all font-sans text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-purple-300 mb-1.5 font-medium">
                      &gt; MESSAGE CONTENT:
                    </label>
                    <textarea
                      id="message"
                      required
                      // Email apps drop or cut very long drafts
                      maxLength={1500}
                      rows={4}
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      placeholder="Describe your project, internship opportunity, or question..."
                      className="w-full px-4 py-3 rounded bg-purple-950/40 border border-purple-500/30 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.2)] focus:outline-none text-purple-100 placeholder:text-purple-500/50 resize-none transition-all font-sans text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group relative w-full py-3.5 rounded border border-cyan-400/80 bg-gradient-to-r from-cyan-950/80 to-purple-950/80 hover:from-cyan-900/90 hover:to-purple-900/90 text-cyan-200 hover:text-white font-bold tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_30px_rgba(6,182,212,0.45)] cursor-pointer mt-2 overflow-hidden hover:-translate-y-0.5 active:scale-[0.99]"
                  >
                    {/* Button hover light sweep */}
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent pointer-events-none" />

                    <div className="flex items-center justify-center gap-2">
                      <span>CONTINUE IN EMAIL APP</span>
                      <span className="text-cyan-400 group-hover:translate-x-1.5 transition-transform duration-200">
                        ▹
                      </span>
                    </div>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

