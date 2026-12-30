"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/** Angle, distance from the centre and size of each speck, in the 400-unit drawing below */
const SPECKS = [
  [
    [12, 191, 1.6], [58, 176, 1], [97, 194, 1.3], [141, 186, 0.9], [188, 192, 1.7], [231, 178, 1], [284, 195, 1.2], [327, 187, 1],
  ],
  [
    [34, 186, 1.1], [79, 195, 1.5], [122, 178, 0.9], [167, 194, 1.2], [214, 188, 1.6], [259, 193, 1], [305, 180, 1.3], [348, 194, 0.9],
  ],
];

const point = (degrees: number, radius: number) => {
  const angle = (degrees * Math.PI) / 180;
  return { cx: (200 + radius * Math.cos(angle)).toFixed(2), cy: (200 + radius * Math.sin(angle)).toFixed(2) };
};

/**
 * The portrait in its holographic ring. Everything moves with CSS transforms and opacity (see .hero-portrait in
 * globals.css), so it needs no WebGL. `live` starts it, once the intro has handed over to the page.
 */
export default function HeroPortrait({ live }: { live: boolean }) {
  const frame = useRef<HTMLDivElement>(null);

  // Nothing moves while the portrait is off the screen
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.paused = String(!entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="hero-portrait" data-live={live}>
      <div className="hero-portrait__glow" aria-hidden="true" />

      <div className="hero-portrait__disc">
        <div className="hero-portrait__photo">
          <Image
            src="/hero/portrait.webp"
            alt="Portrait of Dhaneshwaran, wearing glasses and a navy suit"
            fill
            loading="eager"
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 32vw, 250px"
            className="object-cover"
          />
        </div>
        <div className="hero-portrait__shade" aria-hidden="true" />
        <div className="hero-portrait__scan" aria-hidden="true" />
      </div>

      <svg className="hero-portrait__ring" viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="portrait-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="0.45" stopColor="#8b5cf6" />
            <stop offset="0.75" stopColor="#dcb778" />
            <stop offset="1" stopColor="#f3ddb3" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="168" stroke="#8b5cf6" strokeOpacity="0.28" strokeWidth="7" pathLength="1" />
        <circle cx="200" cy="200" r="168" stroke="url(#portrait-ring)" strokeWidth="1.8" pathLength="1" />
      </svg>

      <svg className="hero-portrait__ticks" viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <circle cx="200" cy="200" r="182" stroke="#a78bfa" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="0.8 8.73" />
        <circle cx="200" cy="200" r="182" stroke="#dcb778" strokeOpacity="0.75" strokeWidth="1" strokeDasharray="64 317.2" />
      </svg>

      {SPECKS.map((specks, layer) => (
        <svg key={layer} className="hero-portrait__specks" viewBox="0 0 400 400" aria-hidden="true">
          {specks.map(([degrees, radius, size]) => (
            <circle key={degrees} {...point(degrees, radius)} r={size} fill={layer ? "#f3ddb3" : "#c4b5fd"} />
          ))}
        </svg>
      ))}

      <svg className="hero-portrait__orbit" viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="portrait-orbit" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#dcb778" stopOpacity="0" />
            <stop offset="1" stopColor="#f3ddb3" />
          </linearGradient>
        </defs>
        {/* A quarter turn of light, brightest at its leading end */}
        <path d="M200 25A175 175 0 0 1 375 200" stroke="url(#portrait-orbit)" strokeWidth="1.4" transform="rotate(-90 200 200)" />
        <circle cx="200" cy="25" r="6" fill="#f3ddb3" fillOpacity="0.22" />
        <circle cx="200" cy="25" r="2.4" fill="#fff6e2" />
      </svg>
    </div>
  );
}
