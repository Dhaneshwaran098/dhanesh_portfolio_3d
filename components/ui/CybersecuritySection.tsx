"use client";

import { useState } from "react";

type SecurityDomain = {
  id: string;
  code: string;
  title: string;
  badge: string;
  description: string;
  topics: string[];
};

type ArchitectureStage = {
  id: string;
  step: string;
  title: string;
  layer: string;
  concept: string;
  controls: string[];
};

const SECURITY_DOMAINS: SecurityDomain[] = [
  {
    id: "SEC_01",
    code: "DOM_01 // NETWORK DEFENSE",
    title: "Network Security",
    badge: "CORE CURRICULUM",
    description: "Study of network communication architectures, security models, and attack surface mitigation strategies across the OSI layers.",
    topics: [
      "Network security fundamentals & protocol analysis",
      "Common security attacks & vulnerability vectors",
      "Attack surface analysis & exposure reduction",
      "Network security models & firewall configurations",
      "Zero Trust concepts & perimeter-less defense principles",
    ],
  },
  {
    id: "SEC_02",
    code: "DOM_02 // APPLIED CRYPTOGRAPHY",
    title: "Cryptography",
    badge: "THEORETICAL & PRACTICAL",
    description: "Mathematical cryptography principles, encryption primitives, and protocols safeguarding data confidentiality and authenticity.",
    topics: [
      "Cryptographic fundamentals & mathematical foundations",
      "Symmetric encryption & stream/block cipher concepts",
      "Authentication, data integrity & digital signatures (SHA-256)",
      "Cryptographic protocols (TLS/SSL) & Public Key Infrastructure (PKI)",
      "Key exchange mechanisms & secure session establishment",
    ],
  },
  {
    id: "SEC_03",
    code: "DOM_03 // FORENSIC ANALYSIS",
    title: "Digital Forensics",
    badge: "INVESTIGATIVE CONCEPTS",
    description: "Methodologies for identifying, preserving, analyzing, and documenting digital evidence during incident response.",
    topics: [
      "Digital evidence collection & chain of custody protocols",
      "Forensic concepts, file system structures & artifacts",
      "Cyber crime fundamentals & threat vector analysis",
      "Investigation concepts & forensic log triage methodologies",
    ],
  },
  {
    id: "SEC_04",
    code: "DOM_04 // FRAMEWORKS & DEFENSE",
    title: "Security Frameworks & Defense",
    badge: "DEFENSIVE STANDARDS",
    description: "Industry-standard threat modeling and defensive frameworks guiding secure software architecture.",
    topics: [
      "MITRE ATT&CK matrix concepts & adversary tactic mapping",
      "Security best practices & system hardening standards",
      "Threat modeling concepts (STRIDE & attack trees)",
      "OWASP Top 10 mitigation & defensive secure coding",
    ],
  },
];

const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: "stage-1",
    step: "01",
    title: "USER / CLIENT",
    layer: "Frontend & Client",
    concept: "Input Validation & Sanitization",
    controls: ["XSS Mitigation & CSP Headers", "Form Payload Sanitization", "Client-Side Rate Throttle"],
  },
  {
    id: "stage-2",
    step: "02",
    title: "APPLICATION",
    layer: "Web & API Services",
    concept: "Least Privilege Routing",
    controls: ["Route Middleware Guards", "CORS Policy Enforcement", "Strict Error Handling"],
  },
  {
    id: "stage-3",
    step: "03",
    title: "NETWORK",
    layer: "Transport Protocol",
    concept: "Encrypted Communication",
    controls: ["HTTPS & TLS 1.3 Encryption", "Zero Trust Architecture", "Firewall & Port Rules"],
  },
  {
    id: "stage-4",
    step: "04",
    title: "AUTH / IAM",
    layer: "Identity Boundaries",
    concept: "Credential Protection",
    controls: ["Salted Hashes (bcrypt/Argon2)", "Role-Based Access Control (RBAC)", "Secure Session Tokens"],
  },
  {
    id: "stage-5",
    step: "05",
    title: "DATA STORAGE",
    layer: "Persistent Database",
    concept: "Storage Defense",
    controls: ["Parameterized SQL Queries", "Zero SQL Injection Surface", "At-Rest Data Protection"],
  },
  {
    id: "stage-6",
    step: "06",
    title: "MONITORING",
    layer: "Telemetry & Logs",
    concept: "Audit & Forensic Logs",
    controls: ["Structured Access Logging", "Anomaly Detection Awareness", "Chain of Custody Logs"],
  },
];

export default function CybersecuritySection() {
  const [selectedStageId, setSelectedStageId] = useState<string>("stage-1");

  const activeStage =
    ARCHITECTURE_STAGES.find((s) => s.id === selectedStageId) || ARCHITECTURE_STAGES[0];

  return (
    <section id="cybersecurity" className="py-24 relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-purple-500/20 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-400 tracking-widest uppercase mb-2">
              <span className="text-purple-400">05 //</span> DEGREE SPECIALIZATION
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              CYBER SECURITY &amp; DEFENSE
            </h2>
          </div>
          <p className="font-mono text-xs text-purple-300/70 max-w-md mt-4 md:mt-0">
            Academic specialization at Rajalakshmi Engineering College exploring defensive network security, cryptographic protocols, digital forensics, and secure-by-design software development.
          </p>
        </div>

        {/* Interactive Secure Architecture Pipeline Visualization */}
        <div className="mb-16 rounded-2xl border border-purple-500/30 bg-[#0c0817]/90 backdrop-blur-md p-6 sm:p-8 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-900/40 pb-4 mb-6">
            <div className="flex items-center gap-2.5 font-mono text-xs text-purple-300">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
              <span className="font-bold text-white uppercase tracking-wider">
                SECURE-BY-DESIGN ARCHITECTURE PIPELINE
              </span>
            </div>
            <span className="font-mono text-[10px] text-purple-400/80">
              CLICK ANY LAYER TO INSPECT CONTROLS
            </span>
          </div>

          {/* Interactive Pipeline Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {ARCHITECTURE_STAGES.map((stage) => {
              const isSelected = selectedStageId === stage.id;

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`p-3.5 rounded-xl border font-mono text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[95px] relative ${
                    isSelected
                      ? "bg-cyan-950/40 border-cyan-400 text-white shadow-[0_0_20px_rgba(6,182,212,0.25)]"
                      : "bg-purple-950/20 border-purple-500/20 text-purple-300 hover:border-purple-400/50 hover:bg-purple-950/40"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={isSelected ? "text-cyan-300 font-bold" : "text-purple-400/70"}>
                      {stage.step}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? "bg-cyan-400 shadow-[0_0_6px_#22d3ee]" : "bg-purple-600"
                      }`}
                    />
                  </div>

                  <div>
                    <div className="text-xs font-bold tracking-tight text-white mb-0.5">
                      {stage.title}
                    </div>
                    <div className="text-[9px] text-purple-400/70 truncate">
                      {stage.layer}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Detail Panel */}
          <div className="p-5 rounded-xl border border-purple-500/30 bg-purple-950/30 font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-purple-900/40">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-400/40 text-cyan-300 font-bold text-[10px]">
                  STAGE {activeStage.step}
                </span>
                <span className="text-white font-bold text-sm">
                  {activeStage.title} ({activeStage.layer})
                </span>
              </div>
              <span className="text-purple-300 text-[11px]">
                KEY DEFENSIVE CONCEPT: <span className="text-cyan-300 font-semibold">{activeStage.concept}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {activeStage.controls.map((control, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-purple-950/40 border border-purple-500/20 text-purple-200 flex items-center gap-2"
                >
                  <span className="text-cyan-400">🛡️</span>
                  <span className="text-[11px]">{control}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Academic Security Domains */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl">
          {SECURITY_DOMAINS.map((domain) => (
            <div
              key={domain.id}
              className="rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between hover:border-cyan-400/60 transition-all hover:shadow-[0_10px_35px_rgba(6,182,212,0.15)] group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-transparent rounded-bl-full pointer-events-none" />

              <div>
                {/* Header */}
                <div className="flex items-center justify-between font-mono text-[10px] text-purple-400/80 mb-3">
                  <span className="font-semibold text-cyan-300 group-hover:text-cyan-200">
                    {domain.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-950/60 border border-purple-500/20 text-purple-300">
                    {domain.badge}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                  {domain.title}
                </h3>

                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed mb-5 font-sans">
                  {domain.description}
                </p>

                {/* Practical Topics List */}
                <ul className="space-y-2 mb-4 text-xs text-purple-300/90 font-mono">
                  {domain.topics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-cyan-400 mt-0.5">▹</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Footer Tag */}
              <div className="pt-4 border-t border-purple-900/40 flex items-center justify-between font-mono text-[10px] text-purple-400/70">
                <span>DEGREE SPECIALIZATION</span>
                <span className="text-cyan-400">DEFENSIVE COMPUTING</span>
              </div>
            </div>
          ))}
        </div>

        {/* Integration Callout */}
        <div className="mt-10 rounded-xl border border-purple-500/30 bg-[#0c0817]/85 backdrop-blur-md p-6 sm:p-8 max-w-6xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-950/50 border border-cyan-500/40 flex items-center justify-center text-cyan-300 text-lg shadow-[0_0_15px_rgba(6,182,212,0.3)] shrink-0">
                🔒
              </div>
              <div>
                <div className="font-bold text-white text-sm">
                  FULL STACK ENGINEERING + CYBER SECURITY MINDSET
                </div>
                <div className="text-purple-300/70 text-[11px] mt-0.5">
                  Combining modern web development with defensive computing principles, secure authentication, and architectural threat awareness.
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-[10px]">
              {["OWASP PRINCIPLES", "ZERO TRUST CONCEPTS", "SECURE API DESIGN", "CRYPTOGRAPHIC INTEGRITY"].map((tag) => (
                <span key={tag} className="px-2.5 py-1 rounded bg-purple-950/60 border border-purple-500/20 text-purple-300 whitespace-nowrap">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
