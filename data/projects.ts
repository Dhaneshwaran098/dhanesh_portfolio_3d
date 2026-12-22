import { SITE_URL } from "@/data/site";
import { GITHUB_URL } from "@/data/socialLinks";

export type ProjectCategory = "all" | "fullstack" | "frontend" | "3d";

export type Project = {
  id: string;
  category: "fullstack" | "frontend" | "3d";
  categoryLabel: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  technologies: string[];
  features: string[];
  status: string;
  githubUrl?: string;
  liveUrl?: string;
  image?: string;
};

export const PROJECTS_DATA: Project[] = [
  {
    id: "PRJ_01",
    category: "fullstack",
    categoryLabel: "Full stack",
    title: "Student Permission Portal",
    shortDescription: "A web-based permission management portal developed for colleges, taking student leave and permission requests through staff approval.",
    detailedDescription: "Replaces paper permission letters with a digital workflow. Students submit a request with their letter, an instructor reviews it, and the head of department gives final approval. Requests and their status are stored in SQLite.",
    technologies: ["Flask", "Python", "SQLite", "HTML5", "CSS3", "JavaScript"],
    features: [
      "Role-based permission requests with multi-tier approval tracking",
      "Student request form with permission letter upload",
      "Lightweight SQLite relational database persistence",
      "Separate dashboards for students, instructors and the head of department",
      "Responsive layout for mobile and desktop browsers",
    ],
    status: "Completed",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_02",
    category: "fullstack",
    categoryLabel: "Full stack",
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
    status: "Client project",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_03",
    category: "frontend",
    categoryLabel: "Frontend",
    title: "Rice Export Business Website",
    shortDescription: "A modern, responsive multi-page web platform created for a rice export business to showcase product catalogs, company profile, and inquiry channels.",
    detailedDescription: "A client website for a rice export business, with a multi-page layout, a product catalog fed from JSON data, and a trade inquiry form for domestic and export buyers.",
    technologies: ["HTML5", "CSS3", "JavaScript", "JSON", "Responsive Web Design"],
    features: [
      "Product catalog rendered from structured JSON data",
      "Company overview and product specifications",
      "Trade inquiry form for buyers",
      "Responsive layout for mobile and desktop",
      "Multi-page navigation with a modern corporate design",
    ],
    status: "Completed",
    githubUrl: "",
    liveUrl: "",
    image: "",
  },
  {
    id: "PRJ_04",
    category: "3d",
    categoryLabel: "3D and interactive",
    title: "3D Holographic Developer Portfolio",
    shortDescription: "A cinematic interactive developer portfolio featuring a custom 3D WebGL holographic projector introduction and real-time shaders.",
    detailedDescription: "A personal portfolio built with Next.js, TypeScript, Three.js, React Three Fiber, GSAP, and custom GLSL shaders. Its choreographed 3D intro shows an optical projector and a holographic panel that turns, breaks into particles and settles into the page heading. It also includes NOVA, an AI assistant that uses Google Gemini through a server-side API route.",
    technologies: ["Next.js", "TypeScript", "Three.js", "React Three Fiber", "GSAP", "GLSL Shaders", "TailwindCSS"],
    features: [
      "Custom GLSL shaders with bloom post-processing",
      "Choreographed GSAP animation timeline with optical beam projection",
      "Particle break-up that settles into the page heading",
      "NOVA AI assistant with a server-side Gemini route and local fallback",
      "Responsive layout with reduced-motion support",
    ],
    status: "Live",
    githubUrl: `${GITHUB_URL}/dhanesh_portfolio_3d`,
    liveUrl: SITE_URL,
    image: "",
  },
];
