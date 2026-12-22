"use client";

export default function AboutSection() {
  return (
    <section id="about" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-purple-500/20 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2">
              <span className="text-purple-400">01 //</span> PROFILE &amp; PHILOSOPHY
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              ABOUT &amp; BACKGROUND
            </h2>
          </div>
          <p className="font-mono text-xs text-purple-300/70 max-w-md mt-4 md:mt-0">
            Undergraduate student in Computer Science &amp; Cyber Security, focused on full-stack web engineering, defensive computing, and interactive digital interfaces.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Bio Card */}
          <div className="lg:col-span-2 rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-purple-950/60 border border-purple-500/30 text-purple-300 font-mono text-xs">
              <span>STUDENT DEVELOPER // TARGET: FULL STACK &amp; SOFTWARE ROLES</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
              Building digital experiences at the intersection of <span className="text-cyan-300">code</span>, <span className="text-purple-300">security</span>, and <span className="text-pink-300">AI</span>.
            </h3>

            <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed font-sans">
              I am Dhaneshwaran, an undergraduate student pursuing B.E. in Computer Science and Engineering with a specialization in Cyber Security at Rajalakshmi Engineering College (Batch of 2028, 2nd year completed, 7.9 CGPA).
            </p>

            <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed font-sans">
              My engineering focus centers on building reliable full-stack web applications, understanding secure software architectures, exploring creative 3D web interfaces with Three.js and React Three Fiber, and incorporating modern AI-assisted development workflows to ship impactful software.
            </p>

            {/* Philosophy Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-purple-900/40">
              {[
                { title: "Practical Web Engineering", desc: "Crafting responsive, clean, and accessible frontend and backend systems with modern tooling." },
                { title: "Security-Minded Architecture", desc: "Grounding software development in cyber defense principles, encryption, and secure routing." },
                { title: "Interactive 3D & Creative Web", desc: "Exploring WebGL, shaders, and choreographed animations that transform user engagement." },
                { title: "Continuous Problem Solving", desc: "Practicing data structures, algorithmic reasoning, and core computer science fundamentals." },
              ].map((pillar) => (
                <div key={pillar.title} className="p-4 rounded-lg bg-purple-950/30 border border-purple-500/20">
                  <h4 className="font-mono text-xs font-bold text-cyan-300 mb-1">
                    ▹ {pillar.title}
                  </h4>
                  <p className="text-xs text-purple-300/70 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* System Telemetry & Environment Specs */}
          <div className="space-y-6">
            <div className="rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 font-mono text-xs space-y-4">
              <div className="flex items-center justify-between border-b border-purple-900/40 pb-3 text-purple-300">
                <span className="font-bold text-cyan-400">{"//"} ACADEMIC &amp; DEV PROFILE</span>
                <span className="text-[10px] text-emerald-400">ACTIVE</span>
              </div>

              <div className="space-y-2.5 text-purple-200/80">
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Institution:</span>
                  <span className="text-right">Rajalakshmi Eng. College</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Degree:</span>
                  <span>B.E. CSE (Cyber Security)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Graduation:</span>
                  <span>Expected 2028</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Current Academic:</span>
                  <span>2nd Year Completed (7.9 CGPA)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Primary Languages:</span>
                  <span>Python, C, JavaScript</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400/70">Tools:</span>
                  <span>VS Code, Git, GitHub</span>
                </div>
              </div>
            </div>

            {/* Quick Contact Card */}
            <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 via-purple-950/30 to-[#0c0817] p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full border border-cyan-400/60 bg-cyan-950/50 flex items-center justify-center mx-auto text-cyan-300 text-xl shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                📡
              </div>
              <h4 className="text-lg font-bold text-white">
                Open to Opportunities
              </h4>
              <p className="text-xs text-purple-200/70 leading-relaxed font-mono">
                Looking for Full Stack Developer and Software Developer internships and opportunities.
              </p>
              <a
                href="#contact"
                className="inline-block w-full py-2.5 rounded border border-cyan-400/60 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200 hover:text-white font-mono text-xs font-bold tracking-wider transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)]"
              >
                GET IN TOUCH
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
