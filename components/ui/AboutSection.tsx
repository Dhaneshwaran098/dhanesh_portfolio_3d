import SectionHeader from "@/components/ui/SectionHeader";

const FOCUS_AREAS = [
  { title: "Practical web engineering", desc: "Building responsive, accessible frontends and the backends behind them." },
  { title: "Security in mind", desc: "Applying what the degree teaches about encryption, access control and defensive design to everyday software." },
  { title: "Interactive 3D web", desc: "Exploring WebGL, shaders and choreographed animation, as in this site's intro." },
  { title: "Problem solving", desc: "Practising data structures, algorithms and core computer science fundamentals." },
];

const PROFILE = [
  ["Institution", "Rajalakshmi Engineering College"],
  ["Degree", "B.E. CSE (Cyber Security)"],
  ["Graduation", "Expected 2028"],
  ["Progress", "2nd year completed, 7.9 CGPA"],
  ["Languages", "Python, C, JavaScript"],
  ["Tools", "VS Code, Git, GitHub"],
];

export default function AboutSection() {
  return (
    <section id="about" className="relative z-10 scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader label="About" title="Background">
          Computer Science and Cyber Security undergraduate focused on full-stack web development and interactive interfaces.
        </SectionHeader>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-2">
            <h3 className="text-2xl font-semibold leading-snug tracking-tight text-white sm:text-3xl">
              Building digital experiences at the intersection of <span className="text-violet-300">code</span>, <span className="text-violet-300">security</span> and <span className="text-violet-300">AI</span>.
            </h3>

            <p className="text-base leading-relaxed text-body">
              I am Dhaneshwaran, an undergraduate student pursuing B.E. in Computer Science and Engineering with a specialization in Cyber Security at Rajalakshmi Engineering College (Batch of 2028, 2nd year completed, 7.9 CGPA).
            </p>

            <p className="text-base leading-relaxed text-body">
              I focus on building reliable full-stack web applications, understanding secure software design, exploring 3D web interfaces with Three.js and React Three Fiber, and using AI tools as part of how I develop.
            </p>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2">
              {FOCUS_AREAS.map((area) => (
                <div key={area.title}>
                  <h4 className="mb-1 text-base font-semibold text-white">{area.title}</h4>
                  <p className="text-sm leading-relaxed text-muted">{area.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">At a glance</h3>
              <dl className="divide-y divide-line text-sm">
                {PROFILE.map(([term, value]) => (
                  <div key={term} className="flex justify-between gap-6 py-2.5">
                    <dt className="text-muted">{term}</dt>
                    <dd className="text-right text-body">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-4 rounded-2xl border border-gold-400/30 bg-surface p-6">
              <h3 className="text-lg font-semibold text-white">Open to opportunities</h3>
              <p className="text-base leading-relaxed text-muted">
                Looking for Full Stack Developer and Software Developer internships and opportunities.
              </p>
              <a
                href="#contact"
                className="flex min-h-11 w-full items-center justify-center rounded-lg border border-gold-400/50 text-base font-semibold text-gold-200 transition-colors hover:bg-gold-400/10"
              >
                Get in touch
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
