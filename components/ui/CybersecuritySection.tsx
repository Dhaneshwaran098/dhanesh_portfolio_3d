"use client";

import { useState } from "react";
import SectionHeader from "@/components/ui/SectionHeader";

type SecurityDomain = {
  id: string;
  title: string;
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
    title: "Network Security",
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
    title: "Cryptography",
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
    title: "Digital Forensics",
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
    title: "Security Frameworks & Defense",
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
    title: "Client",
    layer: "Frontend & Client",
    concept: "Input Validation & Sanitization",
    controls: ["XSS Mitigation & CSP Headers", "Form Payload Sanitization", "Client-Side Rate Throttle"],
  },
  {
    id: "stage-2",
    step: "02",
    title: "Application",
    layer: "Web & API Services",
    concept: "Least Privilege Routing",
    controls: ["Route Middleware Guards", "CORS Policy Enforcement", "Strict Error Handling"],
  },
  {
    id: "stage-3",
    step: "03",
    title: "Network",
    layer: "Transport Protocol",
    concept: "Encrypted Communication",
    controls: ["HTTPS & TLS 1.3 Encryption", "Zero Trust Architecture", "Firewall & Port Rules"],
  },
  {
    id: "stage-4",
    step: "04",
    title: "Authentication",
    layer: "Identity Boundaries",
    concept: "Credential Protection",
    controls: ["Salted Hashes (bcrypt/Argon2)", "Role-Based Access Control (RBAC)", "Secure Session Tokens"],
  },
  {
    id: "stage-5",
    step: "05",
    title: "Data storage",
    layer: "Persistent Database",
    concept: "Storage Defense",
    controls: ["Parameterized SQL Queries", "SQL Injection Prevention", "At-Rest Data Protection"],
  },
  {
    id: "stage-6",
    step: "06",
    title: "Monitoring",
    layer: "Telemetry & Logs",
    concept: "Audit & Forensic Logs",
    controls: ["Structured Access Logging", "Anomaly Detection", "Chain of Custody Logs"],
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
        <SectionHeader label="Cybersecurity" title="Cyber security studies">
          What I study in my Cyber Security specialization at Rajalakshmi Engineering College: network security, cryptography, digital forensics and secure software design.
        </SectionHeader>

        {/* Interactive Secure Architecture Pipeline Visualization */}
        <div className="mb-16 rounded-2xl border border-line bg-surface/90 p-6 sm:p-8 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-4 mb-6">
            <h3 className="text-xl font-semibold text-white">Security at each layer of a web application</h3>
            <p className="text-sm text-muted">Select a layer to see the controls I study for it.</p>
          </div>

          {/* Interactive Pipeline Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {ARCHITECTURE_STAGES.map((stage) => {
              const isSelected = selectedStageId === stage.id;

              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`p-3.5 rounded-xl border  text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[95px] relative ${
                    isSelected
                      ? "bg-violet-500/10 border-violet-400/50 text-white"
                      : "bg-white/[0.03] border-line text-body hover:border-violet-400/50 hover:bg-white/[0.07]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={isSelected ? "text-violet-300 font-bold" : "text-muted"}>
                      {stage.step}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? "bg-violet-400" : "bg-violet-600"
                      }`}
                    />
                  </div>

                  <div>
                    <div className="text-base font-semibold text-white mb-0.5">
                      {stage.title}
                    </div>
                    <div className="text-sm text-muted">
                      {stage.layer}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Detail Panel */}
          <div className="p-5 rounded-xl border border-line bg-white/[0.03] text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-line">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-violet-500/10 border border-violet-400/50 text-violet-300 font-bold text-xs">
                  Layer {activeStage.step}
                </span>
                <span className="text-white font-semibold text-base">
                  {activeStage.title} ({activeStage.layer})
                </span>
              </div>
              <span className="text-body text-sm">
                Key concept: <span className="text-violet-300 font-semibold">{activeStage.concept}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {activeStage.controls.map((control, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-white/[0.03] border border-line text-body flex items-center gap-2"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" aria-hidden="true" />
                  <span className="text-sm">{control}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Academic Security Domains */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SECURITY_DOMAINS.map((domain) => (
            <div
              key={domain.id}
              className="rounded-xl border border-line bg-surface/85 p-6 sm:p-7 flex flex-col justify-between hover:border-violet-400/50 transition-all hover:shadow-[0_10px_35px_rgba(139,92,246,0.15)] group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-violet-500/10 to-transparent rounded-bl-full pointer-events-none" />

              <div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 group-hover:text-violet-300 transition-colors">
                  {domain.title}
                </h3>

                <p className="text-base text-body leading-relaxed mb-5 font-sans">
                  {domain.description}
                </p>

                {/* Practical Topics List */}
                <ul className="space-y-2 mb-4 text-base text-body">
                  {domain.topics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
