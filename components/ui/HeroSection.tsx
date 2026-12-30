import HeroPortrait from "@/components/ui/HeroPortrait";

// Configurable LeetCode problem solve count for easy updating
const LEETCODE_SOLVED_COUNT = "24+";

const TECHNOLOGIES = ["Python", "C", "JavaScript", "Node.js", "Express.js", "Flask", "MySQL", "PostgreSQL", "SQLite", "Three.js / R3F", "GSAP", "Git"];

const FACTS = [
  { value: "2024–2028", label: "B.E. CSE (Cyber Security)", detail: "Rajalakshmi Engineering College" },
  { value: "7.9 CGPA", label: "Academic record", detail: "2nd year completed" },
  { value: "Intern", label: "Altruisty Innovation", detail: "Full stack student portal development" },
  { value: LEETCODE_SOLVED_COUNT, label: "LeetCode problems", detail: "Data structures and algorithms practice" },
];

/** `live` turns true once the intro has handed over to the page, and starts the hero's own animations. */
export default function HeroSection({ live }: { live: boolean }) {
  return (
    <section id="top" className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-32 pb-20">
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[450px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/[0.05] blur-3xl sm:w-[900px]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hero-grid">
          <div className="hero-grid__intro">
            <p className="mb-8 text-sm leading-relaxed text-muted sm:text-base">
              CSE (Cyber Security), Rajalakshmi Engineering College <span className="text-gold-300">Batch of 2028</span>
            </p>

            {/* The intro's particles settle onto the first three children of this block (see heroTargets.ts). Keep their order. */}
            <div className="max-w-4xl space-y-4">
              <h1 className="hero-name" data-live={live}>DHANESHWARAN</h1>

              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium text-white sm:text-2xl">
                <span>Full Stack Developer</span>
                <span className="text-violet-500">/</span>
                <span className="text-violet-300">Cybersecurity Student</span>
              </p>

              <p className="max-w-2xl text-base text-body sm:text-lg">
                &ldquo;Building digital experiences at the intersection of code, security and AI.&rdquo;
              </p>
            </div>

            {/* From here down, the right padding keeps text, buttons and tags clear of the NOVA launcher on narrower screens */}
            <p className="mt-6 max-w-2xl pr-18 text-base leading-relaxed text-muted md:pr-0 sm:text-lg">
              Computer Science and Cyber Security student focused on building modern full-stack applications, exploring 3D web experiences, and developing practical software with security in mind.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 pr-18 md:pr-0">
              <a
                href="#projects"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-gold-400 px-6 text-base font-semibold text-ink transition-colors hover:bg-gold-200"
              >
                <span>View projects</span>
                <svg className="h-4 w-4 transition-transform group-hover:translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-12 items-center rounded-lg border border-line-strong px-6 text-base font-semibold text-white transition-colors hover:border-violet-400 hover:bg-white/[0.04]"
              >
                Get in touch
              </a>
            </div>
          </div>

          <HeroPortrait live={live} />

          <ul className="hero-grid__tags flex flex-wrap content-start gap-2 pr-18 text-sm text-body md:pr-0" aria-label="Main technologies">
            {TECHNOLOGIES.map((tech) => (
              <li key={tech} className="rounded-md border border-line bg-white/[0.03] px-3 py-1">
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <dl className="mt-12 grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {FACTS.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse justify-end rounded-xl border border-line bg-surface p-4 sm:p-5">
              <dt>
                <span className="block text-base font-medium text-white">{fact.label}</span>
                <span className="mt-1 block text-sm text-muted">{fact.detail}</span>
              </dt>
              <dd className="mb-2 text-2xl font-semibold tracking-tight text-violet-200 sm:text-3xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
