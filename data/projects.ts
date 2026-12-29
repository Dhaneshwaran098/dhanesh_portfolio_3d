import { SITE_URL } from "@/data/site";
import { GITHUB_URL } from "@/data/socialLinks";

export type ProjectGroup = "internship" | "applied" | "independent";

export type ProjectImage = { src: string; alt: string };

/** Card facts. NOVA reads these too; the longer write-ups live in caseStudies.ts. */
export type Project = {
  id: "crashvision" | "permission-portal" | "rice-export" | "honeypot" | "portfolio";
  group: ProjectGroup;
  /** Where the work comes from, so internship work is never mistaken for a personal project */
  origin: string;
  title: string;
  shortDescription: string;
  technologies: string[];
  features: string[];
  status: string;
  githubUrl?: string;
  liveUrl?: string;
  /** Real screenshots, 1600x1000. The detail sits on top of the cover; without one, the cover fills the frame. */
  cover: ProjectImage;
  detail?: ProjectImage;
};

/**
 * Not confirmed yet, so the site does not call these internship projects.
 * Correct the label first if needed, then set `confirmed` to true: the card, its heading and the case study all follow.
 */
const INTERNSHIP_SOURCE: Record<"crashvision" | "permission-portal", { confirmed: boolean; label: string }> = {
  crashvision: { confirmed: false, label: "AI and ML internship, 2026" },
  "permission-portal": { confirmed: false, label: "Internship project" },
};

function sourceOf(id: keyof typeof INTERNSHIP_SOURCE, neutralLabel: string): Pick<Project, "group" | "origin"> {
  const { confirmed, label } = INTERNSHIP_SOURCE[id];
  return confirmed ? { group: "internship", origin: label } : { group: "applied", origin: neutralLabel };
}

export const PROJECTS_DATA: Project[] = [
  {
    id: "crashvision",
    ...sourceOf("crashvision", "AI and ML project, 2026"),
    title: "CrashVision AI",
    shortDescription:
      "A prototype that looks for road accidents in uploaded video using a fine-tuned YOLOv8 model, and only raises an event when the detection holds.",
    technologies: ["Python", "Flask", "YOLOv8", "OpenCV", "SQLite", "JavaScript"],
    features: [
      "Frame-by-frame accident detection on uploaded video files",
      "Events confirmed only when detections hold in one place for about a second",
      "Evidence frame saved for every confirmed event",
      "Processing queue with progress, history and email alerts",
      "Dashboard that lists the model's known limitations, including false alarms on normal footage",
    ],
    status: "Prototype",
    cover: {
      src: "/projects/crashvision-overview.webp",
      alt: "CrashVision AI dashboard overview with counts for processed videos and confirmed events",
    },
    detail: {
      src: "/projects/crashvision-system.webp",
      alt: "CrashVision AI system page showing health checks, the confirmation rule and known limitations",
    },
  },
  {
    id: "permission-portal",
    ...sourceOf("permission-portal", "College workflow project"),
    title: "Student Permission Portal",
    shortDescription:
      "Replaces paper permission letters at a college with one request that moves from student to instructor to head of department.",
    technologies: ["Python", "Flask", "SQLite", "HTML5", "CSS3"],
    features: [
      "Leave requests with a reason, attendance figure and uploaded permission letter",
      "Two-stage approval: the instructor first, then the head of department",
      "Separate dashboards for students, instructors and the head of department",
      "Hash-linked activity log that shows when an earlier entry has been changed",
      "Hashed passwords and role checks on every dashboard",
    ],
    status: "Working prototype",
    cover: {
      src: "/projects/portal-instructor.webp",
      alt: "Instructor dashboard with a pending leave request and approve and reject buttons",
    },
    detail: {
      src: "/projects/portal-ledger.webp",
      alt: "Activity log page reporting that the hash chain is verified",
    },
  },
  {
    id: "rice-export",
    group: "independent",
    origin: "Business website",
    title: "Rice Export Business Website",
    shortDescription:
      "A product and inquiry website for a rice export business, with an owner dashboard for managing listings and following up on buyers.",
    technologies: ["Node.js", "Express.js", "SQLite", "EJS", "JavaScript", "CSS3"],
    features: [
      "Product catalogue stored in SQLite and rendered on the server",
      "Bulk inquiry form that saves to the database and prepares a WhatsApp message",
      "Owner dashboard for products, photos and inquiry follow-up",
      "Login rate limiting, CSRF tokens and signed session cookies",
      "Optional email notification for each new inquiry",
    ],
    status: "Live",
    liveUrl: "https://dw-rice-exports.onrender.com",
    cover: {
      src: "/projects/rice-home.webp",
      alt: "Rice export website home page with a paddy field behind the headline",
    },
    detail: {
      src: "/projects/rice-products.webp",
      alt: "Product catalogue cards listing moisture, broken percentage and price",
    },
  },
  {
    id: "honeypot",
    group: "independent",
    origin: "Coursework, team of two",
    title: "AI-Optimized Honeypot Placement",
    shortDescription:
      "Models a network as a graph, predicts the routes an attacker is likely to take, and works out where a few decoy hosts would catch them.",
    technologies: ["Python", "NetworkX", "Streamlit", "React", "pandas", "Matplotlib"],
    features: [
      "Five hand-written search algorithms compared on the same network",
      "Honeypot placement solved as a constraint problem with a budget and minimum spacing",
      "Attack simulation that walks the predicted route",
      "Rule-based classification that explains which rules fired",
      "Comparison against a random placement",
    ],
    status: "Working prototype",
    githubUrl: `${GITHUB_URL}/AI-Optimized-Honeypot-Placement`,
    liveUrl: "https://ai-optimized-honeypot-placement.onrender.com",
    cover: {
      src: "/projects/honeypot-topology.webp",
      alt: "Network graph of 14 hosts with the predicted attack route and three honeypots highlighted",
    },
  },
  {
    id: "portfolio",
    group: "independent",
    origin: "Personal project",
    title: "3D Holographic Developer Portfolio",
    shortDescription:
      "This website: a real-time 3D intro that settles into the page, and an AI assistant that answers from the portfolio's own facts.",
    technologies: ["Next.js", "TypeScript", "Three.js", "React Three Fiber", "GSAP", "GLSL Shaders", "TailwindCSS"],
    features: [
      "Holographic projector intro built with custom GLSL shaders",
      "Panel that breaks into particles and settles into the page heading",
      "NOVA AI assistant with a server-side Gemini route and local fallback",
      "Skip, replay and reduced-motion support",
      "Responsive layout for phones, tablets and desktops",
    ],
    status: "Live",
    githubUrl: `${GITHUB_URL}/dhanesh_portfolio_3d`,
    liveUrl: SITE_URL,
    cover: {
      src: "/projects/portfolio-intro.webp",
      alt: "The 3D intro: a holographic panel floating above a metal projector",
    },
    detail: {
      src: "/projects/portfolio-nova.webp",
      alt: "The NOVA assistant open beside the portfolio's first screen",
    },
  },
];
