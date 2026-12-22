"use client";

export default function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Base near-black tone */}
      <div className="absolute inset-0 bg-[#030207]" />

      {/* Top Hero Violet Atmosphere Glow */}
      <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-violet-900/18 via-purple-950/10 to-transparent rounded-full blur-[140px]" />

      {/* Subtle Indigo / Magenta Accent Pools */}
      <div className="absolute top-[35%] -left-[10%] w-[500px] h-[500px] bg-violet-950/12 rounded-full blur-[120px]" />
      <div className="absolute top-[65%] -right-[10%] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[140px]" />
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[400px] bg-indigo-950/15 rounded-full blur-[130px]" />

      {/* Ultra-subtle cyber grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,85,247,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,85,247,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_30%,#000_60%,transparent_100%)] opacity-70" />
    </div>
  );
}
