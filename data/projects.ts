export type ProjectCategory = "all" | "fullstack" | "frontend" | "3d";

export type Project = {
  id: string;
  tag: string;
  category: "fullstack" | "frontend" | "3d";
  categoryLabel: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  technologies: string[];
  features: string[];
  status: string;
  metrics: string;
  githubUrl?: string;
  liveUrl?: string;
  image?: string;
};

export const PROJECTS_DATA: Project[] = [
  {
    id: "PRJ_01",
    tag: "WEB APP / PYTHON",
    category: "fullstack",
    categoryLabel: "FULL STACK",
    title: "Student Permission Portal",
    shortDescription: "A web-based permission management portal developed for college and student administrative workflows, streamlining gate passes and approvals.",
    detailedDescription: "Developed to modernize and digitalize institutional permission requests, gate passes, and leave approvals in a college setting. The application provides dedicated student submission workflows, administrative verification checks, and request tracking with lightweight relational persistence.",
    technologies: ["Flask", "Python", "SQLite", "HTML5", "CSS3", "JavaScript"],
    features: [
      "Role-based permission request and multi-tier approval tracking",
      "Student form validation with structured credential verification",
      "Lightweight SQLite relational database persistence",
      "Admin/Staff management dashboard for request approvals and logging",
      "Responsive layout optimized for mobile and desktop browser environments",
    ],
    status: "COMPLETED",
    metrics: "COLLEGE UTILITY // FLASK BACKEND",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_02",
    tag: "FULL STACK / CLIENT",
    category: "fullstack",
    categoryLabel: "FULL STACK",
    title: "Food Ordering Website",
    shortDescription: "A full-stack food ordering web application developed as a freelance/client project, featuring menu browsing, cart management, and order submission.",
    detailedDescription: "Engineered as a freelance client solution for restaurant menu presentation and digital customer ordering. Features dynamic item categorization, client-side cart calculation with persistent state, and an Express.js backend for order ingestion and MySQL relational storage.",
    technologies: ["Node.js", "Express.js", "MySQL", "HTML5", "CSS3", "JavaScript", "REST APIs"],
    features: [
      "Dynamic menu catalog with instant category filtering and item details",
      "Interactive shopping cart with live subtotal calculation and state persistence",
      "RESTful API endpoints for order placement and submission verification",
      "Relational MySQL schema structured for menu items and order records",
      "Mobile-friendly checkout workflow tailored for food ordering",
    ],
    status: "CLIENT PROJECT",
    metrics: "FREELANCE WORK // REST API + MYSQL",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_03",
    tag: "FRONTEND / BUSINESS",
    category: "frontend",
    categoryLabel: "FRONTEND / WEB",
    title: "Rice Export Business Website",
    shortDescription: "A modern, responsive multi-page web platform created for a rice export business to showcase product catalogs, company profile, and inquiry channels.",
    detailedDescription: "A commercial client web platform developed for an agricultural rice export enterprise. Delivers high visual fidelity, seamless multi-page routing, structured product catalog specifications fed from JSON data, and dedicated trade inquiry capture for domestic and export buyers.",
    technologies: ["HTML5", "CSS3", "JavaScript", "JSON", "Responsive Web Design"],
    features: [
      "Structured product catalog dynamically rendered from structured JSON datasets",
      "Comprehensive company overview, export standards, and product quality specifications",
      "Direct commercial trade inquiry capture form for international clients",
      "Optimized static asset loading with high-performance responsive layout",
      "Cross-browser tested navigation and modern corporate visual presentation",
    ],
    status: "COMPLETED",
    metrics: "BUSINESS CLIENT // RESPONSIVE UI",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_04",
    tag: "3D WEBGL & CREATIVE",
    category: "3d",
    categoryLabel: "3D & INTERACTIVE",
    title: "3D Holographic Developer Portfolio",
    shortDescription: "A cinematic interactive developer portfolio featuring a custom 3D WebGL holographic projector introduction, real-time shaders, and HUD aesthetics.",
    detailedDescription: "A personal engineering portfolio built with Next.js, TypeScript, Three.js, React Three Fiber, GSAP, and custom GLSL shaders. Features a 10.5-second choreographed 3D intro featuring an optical projector, luminous holographic HUD panel, 360-degree spatial rotation, particle disintegration, and typography convergence into the main portfolio interface.",
    technologies: ["Next.js", "TypeScript", "Three.js", "React Three Fiber", "GSAP", "GLSL Shaders", "TailwindCSS"],
    features: [
      "Custom GLSL shader illumination pipelines with bloom emission thresholding",
      "Choreographed GSAP animation timeline with optical beam projection",
      "Volumetric particle disintegration and typography convergence",
      "High-performance ACES Filmic postprocessing and depth extrusion",
      "Keyboard-accessible, responsive cybernetic HUD design system",
    ],
    status: "ACTIVE PRODUCTION",
    metrics: "INTERACTIVE 3D // NEXT.JS + R3F",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
];
