export interface NovaKnowledgeProfile {
  name: string;
  role: string;
  institution: string;
  degree: string;
  specialization: string;
  expectedGraduation: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  status: string;
  bio: string;
  mission: string;
}

export const NOVA_PROFILE: NovaKnowledgeProfile = {
  name: "Dhaneshwaran",
  role: "Full Stack Developer",
  institution: "Rajalakshmi Engineering College",
  degree: "B.E. / B.Tech in Computer Science and Engineering",
  specialization: "Cyber Security",
  expectedGraduation: "2028",
  location: "Chennai, India",
  email: "dhanesh.dev.tech@gmail.com",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
  status: "Open for Full Stack Developer roles, software internships, and technical collaborations",
  bio: "Full Stack Developer and Computer Science undergraduate specializing in Cyber Security at Rajalakshmi Engineering College. Experienced in building responsive web applications, backend REST APIs, relational database architectures, and secure institutional portals.",
  mission: "Building digital experiences at the intersection of modern code, defensive cybersecurity principles, and intuitive visual interfaces.",
};

export const NOVA_SKILLS = {
  programming: ["Python", "C", "JavaScript"],
  frontend: ["HTML5", "CSS3", "JavaScript", "Responsive Web Design"],
  backend: ["Node.js", "Express.js", "Flask"],
  databases: ["MySQL", "PostgreSQL", "SQLite"],
  coreCS: ["Data Structures & Algorithms (24+ LeetCode problems solved)", "Object-Oriented Programming (OOP)", "Operating Systems", "Database Management Systems (DBMS)"],
  cybersecurity: [
    "Network Security & Traffic Analysis (Wireshark, OSI layer inspection)",
    "Cryptographic Principles & PKI (AES, RSA, Hashing, Digital Signatures, TLS)",
    "Defensive Computing & Threat Mitigation (Input Sanitization, Least Privilege, Zero Trust)",
    "Web Application Security (OWASP Top 10, SQLi, XSS, CSRF Prevention)"
  ],
  tools: ["Git", "GitHub", "Linux / Unix CLI", "VS Code"],
  concepts: ["RESTful API Architecture", "Component-Based UI", "State Management", "TailwindCSS"],
};

export const NOVA_EXPERIENCE = [
  {
    role: "Software Developer Intern",
    company: "Altruisty Innovation",
    focus: "Full-Stack Development & Institutional Utility Engineering",
    highlights: [
      "Engineered a centralized Student Permission Portal streamlining institutional approval workflows.",
      "Implemented role-based access control (RBAC) and structured form validation.",
      "Integrated SQLite database persistence for student records and audit trails.",
      "Built responsive, accessible user interfaces tested across device viewports."
    ]
  },
  {
    role: "B.E. Computer Science & Engineering (Cyber Security)",
    company: "Rajalakshmi Engineering College",
    focus: "Undergraduate Degree Program (2024–2028)",
    highlights: [
      "Specializing in Cyber Security fundamentals, network defensive architectures, and cryptography.",
      "Studying core computer science: DSA, Operating Systems, Database Management, and Computer Networks.",
      "Active problem solving with 24+ algorithmic challenges solved on LeetCode."
    ]
  }
];

export const NOVA_SUGGESTIONS = [
  "👤 Who is Dhaneshwaran?",
  "🚀 Show me your projects",
  "⚡ What are your skills?",
  "🛡️ Tell me about your cybersecurity work",
  "💼 What did you do at Altruisty?",
  "✉️ How can I contact you?",
  "🎯 Go to Projects section",
];

export interface NovaQueryResult {
  reply: string;
  navigateTo?: string;
  actionLabel?: string;
  actionTarget?: string;
}

/**
 * Intelligent local intent parser for NOVA assistant.
 * Handles exact questions, partial matching, keyword queries, and navigation commands.
 */
export function processNovaQuery(query: string): NovaQueryResult {
  const q = query.trim().toLowerCase();

  // 1. Navigation intents
  if (
    q.includes("go to project") ||
    q.includes("show project") ||
    q.includes("take me to project") ||
    q.includes("navigate to project") ||
    q.includes("open project") ||
    q === "projects" ||
    q === "project"
  ) {
    return {
      reply: "Navigating to the **Projects** section. Dhaneshwaran has engineered 4 featured projects spanning Full Stack web applications, freelance business platforms, and 3D WebGL interfaces.",
      navigateTo: "projects",
      actionLabel: "Scroll to Projects",
      actionTarget: "projects"
    };
  }

  if (
    q.includes("go to skill") ||
    q.includes("show skill") ||
    q.includes("take me to skill") ||
    q.includes("navigate to skill") ||
    q.includes("open skill") ||
    q === "skills" ||
    q === "skill"
  ) {
    return {
      reply: "Navigating to the **Skills** matrix. Dhaneshwaran's stack covers Programming (Python, C, JS), Frontend, Backend (Node.js, Express, Flask), Databases (MySQL, PostgreSQL, SQLite), and Cyber Security.",
      navigateTo: "skills",
      actionLabel: "Scroll to Skills",
      actionTarget: "skills"
    };
  }

  if (
    q.includes("go to experience") ||
    q.includes("show experience") ||
    q.includes("take me to experience") ||
    q.includes("navigate to experience") ||
    q.includes("open experience") ||
    q === "experience"
  ) {
    return {
      reply: "Navigating to the **Experience** timeline, featuring Dhaneshwaran's software internship at Altruisty Innovation and academic milestones at Rajalakshmi Engineering College.",
      navigateTo: "experience",
      actionLabel: "Scroll to Experience",
      actionTarget: "experience"
    };
  }

  if (
    q.includes("go to cyber") ||
    q.includes("show cyber") ||
    q.includes("take me to cyber") ||
    q.includes("security") ||
    q.includes("open cyber")
  ) {
    return {
      reply: "Navigating to the **Cybersecurity** section, highlighting Dhaneshwaran's academic specialization in Network Security, Cryptography, Defensive Computing, and Web Application Security.",
      navigateTo: "cybersecurity",
      actionLabel: "Scroll to Cybersecurity",
      actionTarget: "cybersecurity"
    };
  }

  if (
    q.includes("go to contact") ||
    q.includes("take me to contact") ||
    q.includes("show contact") ||
    q.includes("navigate to contact") ||
    q.includes("open contact") ||
    q === "contact"
  ) {
    return {
      reply: "Navigating to the **Contact** transmission terminal. You can reach out directly via `dhanesh.dev.tech@gmail.com` or connect on GitHub / LinkedIn.",
      navigateTo: "contact",
      actionLabel: "Scroll to Contact",
      actionTarget: "contact"
    };
  }

  if (
    q.includes("go to about") ||
    q.includes("take me to about") ||
    q.includes("show about") ||
    q === "about"
  ) {
    return {
      reply: "Navigating to the **About** section detailing Dhaneshwaran's background, education at Rajalakshmi Engineering College, and engineering philosophy.",
      navigateTo: "about",
      actionLabel: "Scroll to About",
      actionTarget: "about"
    };
  }

  // 2. Profile & Identity queries
  if (
    q.includes("who are you") ||
    q.includes("what is nova") ||
    q.includes("who is nova")
  ) {
    return {
      reply: "I am **NOVA**, the holographic AI assistant for **Dhaneshwaran's** engineering portfolio. I can answer questions about his skills, projects, internship experience, cybersecurity specialization, or navigate you directly across the portfolio."
    };
  }

  if (
    q.includes("who is dhanesh") ||
    q.includes("tell me about dhanesh") ||
    q.includes("introduce") ||
    q.includes("bio") ||
    q.includes("about him") ||
    q.includes("about you")
  ) {
    return {
      reply: `**${NOVA_PROFILE.name}** is a **${NOVA_PROFILE.role}** and Computer Science undergraduate specializing in **${NOVA_PROFILE.specialization}** at **${NOVA_PROFILE.institution}** (Class of ${NOVA_PROFILE.expectedGraduation}).\n\nHe engineers full-stack applications with Python, JavaScript, Node.js, Express, and modern databases, combining development expertise with a defensive cybersecurity mindset.`,
      actionLabel: "View About Section",
      actionTarget: "about"
    };
  }

  // 3. Education / College queries
  if (
    q.includes("education") ||
    q.includes("college") ||
    q.includes("university") ||
    q.includes("degree") ||
    q.includes("study") ||
    q.includes("graduat")
  ) {
    return {
      reply: `Dhaneshwaran is pursuing his **${NOVA_PROFILE.degree}** with a specialization in **${NOVA_PROFILE.specialization}** at **${NOVA_PROFILE.institution}**, Chennai (Expected Graduation: **${NOVA_PROFILE.expectedGraduation}**).\n\nHis coursework encompasses Core Computer Science (DSA, OOP, OS, DBMS) alongside defensive computing, network traffic inspection, and applied cryptography.`
    };
  }

  // 4. Specific Project Queries
  if (q.includes("rice") || q.includes("export")) {
    return {
      reply: `🌾 **Rice Export Business Website**\n\nA responsive commercial web platform engineered for an agricultural rice export enterprise. Features dynamic product catalog rendering from JSON datasets, comprehensive quality specifications, and direct international trade inquiry handling.`,
      actionLabel: "View in Projects",
      actionTarget: "projects"
    };
  }

  if (q.includes("food") || q.includes("ordering") || q.includes("restaurant")) {
    return {
      reply: `🍔 **Food Ordering Website**\n\nA full-stack food ordering platform built with Node.js, Express.js, and MySQL. Features dynamic menu filtering, interactive shopping cart with live subtotal calculation, persistent client state, and RESTful API endpoints for order placement.`,
      actionLabel: "View in Projects",
      actionTarget: "projects"
    };
  }

  if (q.includes("student") || q.includes("permission") || q.includes("portal") || q.includes("gate pass")) {
    return {
      reply: `🎓 **Student Permission Portal**\n\nA centralized web utility developed during his internship and college workflows using Flask, Python, and SQLite. Streamlines student gate pass submissions, role-based authorization, and administrative approval tracking with relational data persistence.`,
      actionLabel: "View in Projects",
      actionTarget: "projects"
    };
  }

  if (q.includes("hologram") || q.includes("portfolio") || q.includes("3d")) {
    return {
      reply: `🔮 **3D Holographic Developer Portfolio**\n\nThis very portfolio! Built with Next.js, TypeScript, Three.js, React Three Fiber, and GSAP. Features a choreographed 10.5-second optical projector introduction, particle typography disintegration/reorganization, and HUD cybernetic interfaces.`,
      actionLabel: "View in Projects",
      actionTarget: "projects"
    };
  }

  // 5. General Projects overview
  if (q.includes("project") || q.includes("built") || q.includes("portfolio work") || q.includes("what did you make")) {
    return {
      reply: `Dhaneshwaran has built **4 real-world projects**:\n\n1. **Student Permission Portal** (Flask, Python, SQLite) — Institutional permission & gate pass management\n2. **Food Ordering Website** (Node.js, Express, MySQL) — Dynamic menu, shopping cart & REST API\n3. **Rice Export Business Website** (HTML5, CSS3, JS, JSON) — Commercial export catalog & trade inquiries\n4. **3D Holographic Portfolio** (Next.js, Three.js, R3F, GSAP) — Cinematic WebGL experience\n\nWould you like me to jump to the Projects section?`,
      actionLabel: "Open Projects Section",
      actionTarget: "projects"
    };
  }

  // 6. Internship / Experience
  if (
    q.includes("intern") ||
    q.includes("altruisty") ||
    q.includes("work") ||
    q.includes("job") ||
    q.includes("experience")
  ) {
    return {
      reply: `Dhaneshwaran served as a **Software Developer Intern at Altruisty Innovation**.\n\nKey achievements:\n• Developed a centralized Student Permission Portal with multi-tier role-based approvals.\n• Built responsive frontend interfaces paired with Python/Flask backend logic.\n• Integrated SQLite database persistence and secure form validation for credential verification.`,
      actionLabel: "View Experience",
      actionTarget: "experience"
    };
  }

  // 7. Skills & Technologies
  if (
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("stack") ||
    q.includes("language") ||
    q.includes("python") ||
    q.includes("javascript") ||
    q.includes("node") ||
    q.includes("database") ||
    q.includes("sql")
  ) {
    return {
      reply: `Dhaneshwaran's technical capabilities include:\n\n• **Languages:** Python, C, JavaScript\n• **Frontend:** HTML5, CSS3, Modern JS, Responsive Design, TailwindCSS\n• **Backend:** Node.js, Express.js, Flask, REST APIs\n• **Databases:** MySQL, PostgreSQL, SQLite\n• **Core CS:** Data Structures & Algorithms (24+ LeetCode solved), OOP, OS, DBMS\n• **Tools:** Git, GitHub, Linux/Unix CLI, VS Code`,
      actionLabel: "Explore Skills Matrix",
      actionTarget: "skills"
    };
  }

  // 8. Cybersecurity specialization
  if (
    q.includes("cyber") ||
    q.includes("security") ||
    q.includes("crypto") ||
    q.includes("owasp") ||
    q.includes("defensive") ||
    q.includes("network")
  ) {
    return {
      reply: `As part of his B.E. specialization in **Cyber Security**, Dhaneshwaran focuses on 4 foundational domains:\n\n1. **Network Security & Traffic Analysis:** Packet inspection, Wireshark, OSI layers\n2. **Cryptographic Principles & PKI:** Symmetric/Asymmetric ciphers (AES, RSA), Hashing, TLS/SSL\n3. **Defensive Computing:** Input sanitization, Least Privilege, Zero Trust architecture\n4. **Web Application Security:** OWASP Top 10 mitigation, SQLi/XSS/CSRF prevention`,
      actionLabel: "View Cybersecurity Details",
      actionTarget: "cybersecurity"
    };
  }

  // 9. Contact queries
  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("hire") ||
    q.includes("reach") ||
    q.includes("touch") ||
    q.includes("github") ||
    q.includes("linkedin") ||
    q.includes("message")
  ) {
    return {
      reply: `You can reach **Dhaneshwaran** directly through:\n\n• **Email:** \`${NOVA_PROFILE.email}\`\n• **GitHub:** [github.com](${NOVA_PROFILE.github})\n• **LinkedIn:** [linkedin.com](${NOVA_PROFILE.linkedin})\n• **Status:** ${NOVA_PROFILE.status}\n\nWould you like me to open the transmission form?`,
      actionLabel: "Open Contact Form",
      actionTarget: "contact"
    };
  }

  // 10. Default contextual fallback
  return {
    reply: `I can help you explore **Dhaneshwaran's** portfolio! You can ask me about:\n\n• **His Background & Education** (Rajalakshmi Engineering College)\n• **Real Projects** (Student Portal, Food Ordering, Rice Export, 3D Portfolio)\n• **Technical Skills** (Python, Node.js, SQL, Frontend, Backend)\n• **Software Internship** (Altruisty Innovation)\n• **Cybersecurity Specialization** (Network Defense, Cryptography, OWASP)\n• **Contact Channels** (Direct Email, LinkedIn, GitHub)\n• **Navigation** ("Take me to projects", "Go to contact", etc.)`,
    actionLabel: "View All Projects",
    actionTarget: "projects"
  };
}
