import { PROJECTS_DATA, type Project } from "@/data/projects";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

/**
 * NOVA's facts about Dhaneshwaran. Everything here must match what the
 * portfolio pages show; projects come straight from data/projects.ts.
 */
export const NOVA_PROFILE = {
  name: "Dhaneshwaran",
  role: "Full Stack Developer",
  institution: "Rajalakshmi Engineering College",
  degree: "B.E. in Computer Science and Engineering",
  specialization: "Cyber Security",
  expectedGraduation: "2028",
  academicRecord: "2nd year completed, 7.9 CGPA",
  // Same fact worded for Gemini, which misread the short form as "in his second year"
  academicProgress: "first two years of a four-year degree completed, 7.9 CGPA",
  location: "Chennai, India",
  email: CONTACT_EMAIL,
  status: "Open to Full Stack and Software Developer roles, internships and technical collaborations",
  leetcode: "24+ LeetCode problems solved",
};

export const NOVA_SKILLS = {
  Programming: ["Python", "C", "JavaScript"],
  Frontend: ["HTML5", "CSS3", "JavaScript", "TailwindCSS"],
  Backend: ["Node.js", "Express.js", "Flask", "REST APIs"],
  Databases: ["MySQL", "PostgreSQL", "SQLite"],
  "3D and interactive": ["Three.js", "React Three Fiber", "GSAP", "GLSL shaders (exploring)"],
  "Core CS": ["Data Structures & Algorithms", "DBMS", "Operating Systems", "Computer Networks", "OOP"],
  Cybersecurity: ["Network Security", "Cryptography", "Digital Forensics", "Security Frameworks & Defense"],
  Tools: ["Git", "GitHub", "VS Code"],
  "AI tools": ["ChatGPT", "Gemini", "Cursor AI", "Claude"],
};

export const NOVA_SECURITY_DOMAINS = [
  { title: "Network Security", topics: "protocol analysis, attack surface reduction, firewalls and Zero Trust concepts" },
  { title: "Cryptography", topics: "symmetric encryption, hashing, digital signatures, TLS/SSL and PKI" },
  { title: "Digital Forensics", topics: "evidence handling, chain of custody and log triage concepts" },
  { title: "Security Frameworks & Defense", topics: "OWASP Top 10, MITRE ATT&CK concepts and threat modeling" },
];

export const NOVA_INTERNSHIP = {
  role: "Full Stack Developer Intern",
  company: "Altruisty Innovation Pvt Ltd",
  period: "December 2025 to January 2026",
  highlights: [
    "Built a student portal as part of full-stack web development work",
    "Developed responsive frontend interfaces and integrated backend routes",
    "Assisted with database management, form validation and workflow testing",
  ],
  technologies: ["JavaScript", "HTML5", "CSS3", "Node.js", "Express.js", "MySQL", "Git"],
};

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
  /** false when no topic matched and the reply is only the general help text */
  matched?: boolean;
}

const NAVIGATION_RESULTS = {
  projects: {
    reply: "Opening **Projects**. There are five to look through.",
    navigateTo: "projects",
    actionLabel: "Scroll to Projects",
    actionTarget: "projects"
  },
  skills: {
    reply: "Here are his **Skills**, grouped by area.",
    navigateTo: "skills",
    actionLabel: "Scroll to Skills",
    actionTarget: "skills"
  },
  experience: {
    reply: "Here's his **Experience**: the Altruisty internship and his degree.",
    navigateTo: "experience",
    actionLabel: "Scroll to Experience",
    actionTarget: "experience"
  },
  cybersecurity: {
    reply: "Opening **Cybersecurity**, his degree specialization.",
    navigateTo: "cybersecurity",
    actionLabel: "Scroll to Cybersecurity",
    actionTarget: "cybersecurity"
  },
  contact: {
    reply: "Here's the **Contact** section. Email is the quickest way to reach him.",
    navigateTo: "contact",
    actionLabel: "Scroll to Contact",
    actionTarget: "contact"
  },
  about: {
    reply: "Here's a little **About** Dhaneshwaran.",
    navigateTo: "about",
    actionLabel: "Scroll to About",
    actionTarget: "about"
  }
} satisfies Record<string, NovaQueryResult>;

type NovaSection = keyof typeof NAVIGATION_RESULTS;

const SECTION_PATTERNS: [NovaSection, string][] = [
  ["cybersecurity", "(?:cyber ?security|cyber|network security|security)"],
  ["projects", "projects?"],
  ["skills", "skills?"],
  ["experience", "(?:work )?experience"],
  ["contact", "contacts?"],
  ["about", "about(?: (?:me|you|him|dhaneshwaran))?"],
];

// Polite lead-ins that can come before a command
const LEAD_IN =
  "(?:(?:hey|hi|hello|ok|okay|nova|please|now|just|can you|could you|would you|will you|i want to|i would like to|i'd like to|let's|lets|let us|how do i|how can i) )*";
const DETERMINER = "(?:(?:the|your|his|my|dhaneshwaran's) )?";
// Words that may follow the section name and still describe the section
const SECTION_NOUN =
  "(?: (?:section|page|area|part|tab|panel|timeline|matrix|terminal|form|details|info|information|projects?|skills?|work))*";
const SIGN_OFF = "(?: (?:please|now|for me|thanks|thank you))*";

// "go to projects", "take me back to the skills section"
const MOVE_VERB =
  "(?:(?:go|get|jump|scroll|head|move|switch|skip|return)(?: me)?(?: back)?(?: down| up| over)? to|(?:take|bring|send) me(?: back)? to|navigate(?: me)?(?: back)?(?: to)?)";
// "open contact", "show cybersecurity projects"
const OPEN_VERB = "(?:open(?: up)?|show|view|display)";

const NAVIGATION_PATTERNS = SECTION_PATTERNS.map(([section, name]) => {
  const target = `${DETERMINER}${name}${SECTION_NOUN}`;
  return {
    section,
    pattern: new RegExp(
      `^${LEAD_IN}(?:` +
        // A move command may carry a reason: "go to contact so I can email him"
        `${MOVE_VERB} ${target}${SIGN_OFF}(?: (?:so|because|where|to|for) .*)?|` +
        `${OPEN_VERB} ${target}${SIGN_OFF}|` +
        // "show me your projects" is a question; "show me the projects section" is a command
        `show me ${DETERMINER}${name}(?: \\w+)? (?:section|page)${SIGN_OFF}` +
        `)$`
    ),
    // "projects section", accepted only as the whole message
    nameOnly: new RegExp(`^${LEAD_IN}${DETERMINER}${name} (?:section|page)${SIGN_OFF}$`),
  };
});

/**
 * Returns the section the visitor explicitly asked to be taken to, if any.
 * The command has to be a whole clause ("open cybersecurity"), so questions
 * that only mention a section ("What is network security?") return undefined.
 */
function detectNavigation(query: string): NovaSection | undefined {
  const clauses = query
    .toLowerCase()
    .replace(/\u2019/g, "'")
    .split(/[,.;:!?\n]+|\b(?:and then|and|then)\b/)
    .map((clause) => clause.replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // "Do not, under any circumstances, go to projects"
  if (clauses.some((clause) => /^(?:please )?(?:do not|don't|dont|never)$/.test(clause))) return undefined;

  if (clauses.length === 1) {
    const named = NAVIGATION_PATTERNS.find(({ nameOnly }) => nameOnly.test(clauses[0]));
    if (named) return named.section;
  }
  for (const clause of clauses) {
    const match = NAVIGATION_PATTERNS.find(({ pattern }) => pattern.test(clause));
    if (match) return match.section;
  }
  return undefined;
}

export interface NovaHistoryItem {
  role: "user" | "nova";
  text: string;
}

// ---------------------------------------------------------------------------
// Local answers (used when Gemini is not configured or fails)
// ---------------------------------------------------------------------------

type Topic = { kind: "project"; project: Project } | { kind: "projects" | "internship" | "security" | "skills" };

const bullets = (items: string[]) => items.map((item) => `• ${item}`).join("\n");
const listOf = (items: string[]) => new Intl.ListFormat("en").format(items);
const TO_PROJECTS = { actionLabel: "View Projects", actionTarget: "projects" };

const [CRASHVISION, PERMISSION_PORTAL, RICE_EXPORT, HONEYPOT, HOLOGRAPHIC_PORTFOLIO] = PROJECTS_DATA;

function projectNamedIn(text: string): Project | undefined {
  if (/\b(?:crash ?vision|accidents?|yolo\w*)\b/.test(text)) return CRASHVISION;
  if (/\b(?:honey ?pots?|attack paths?)\b/.test(text)) return HONEYPOT;
  if (/\b(?:rice|export)\b/.test(text)) return RICE_EXPORT;
  if (/\b(?:permission|gate ?pass(?:es)?|portal)\b/.test(text)) return PERMISSION_PORTAL;
  if (/\b(?:hologra\w*|3d|intro|portfolio)\b/.test(text) && !/\bprojects\b/.test(text)) return HOLOGRAPHIC_PORTFOLIO;
  return undefined;
}

const ORDINALS: [RegExp, number][] = [
  [/\b(?:first|1st)\b|\bproject (?:1|one)\b/, 0],
  [/\b(?:second|2nd)\b|\bproject (?:2|two)\b/, 1],
  [/\b(?:third|3rd)\b|\bproject (?:3|three)\b/, 2],
  [/\b(?:fourth|4th)\b|\bproject (?:4|four)\b/, 3],
  [/\b(?:fifth|5th|last)\b|\bproject (?:5|five)\b/, 4],
];

/** "the second project", "project 3", or "the second one" after projects came up */
function projectByPosition(q: string, topic?: Topic): Project | undefined {
  const aboutProjects =
    /\bproject\b/.test(q) || (/\bone\b/.test(q) && (topic?.kind === "projects" || topic?.kind === "project"));
  if (!aboutProjects) return undefined;
  const position = ORDINALS.find(([pattern]) => pattern.test(q))?.[1];
  return position === undefined ? undefined : PROJECTS_DATA[position];
}

/** What the conversation was last about, so "it" and "those technologies" can be resolved */
function findTopic(history: NovaHistoryItem[]): Topic | undefined {
  for (const { text } of [...history].reverse()) {
    const mentioned = PROJECTS_DATA.filter((project) => text.includes(project.title));
    if (mentioned.length > 1) return { kind: "projects" };
    if (mentioned.length === 1) return { kind: "project", project: mentioned[0] };

    const lower = text.toLowerCase();
    if (/\b(?:altruisty|intern(?:ship)?)\b/.test(lower)) return { kind: "internship" };
    const project = projectNamedIn(lower);
    if (project) return { kind: "project", project };
    if (/\bprojects\b/.test(lower)) return { kind: "projects" };
    if (/\b(?:cyber ?\w*|security|cryptography)\b/.test(lower)) return { kind: "security" };
    if (/\bskills?\b/.test(lower)) return { kind: "skills" };
  }
  return undefined;
}

const ASKS_TECH = /\b(?:tech\w*|stack|built with|made with|uses?|used|using|languages?|databases?|frameworks?|tools?)\b/;
const ASKS_MORE = /\b(?:more|details?|deeper|elaborate|explain|features?|how)\b/;
const ASKS_LINK = /\b(?:links?|repo(?:sitory)?|source code|github|live|demo|url)\b/;

function describeProject(project: Project, q: string): NovaQueryResult {
  const name = `**${project.title}**`;

  if (ASKS_LINK.test(q)) {
    if (project === HOLOGRAPHIC_PORTFOLIO) {
      return { reply: `You're looking at it. This site is the live version, and the source code is at ${project.githubUrl}`, ...TO_PROJECTS };
    }
    const links = [project.githubUrl, project.liveUrl].filter(Boolean);
    return {
      reply: links.length
        ? `Here you go: ${links.join(" and ")}`
        : `The portfolio doesn't include a public link or repository for the ${name} yet. You can ask him for one by email at \`${NOVA_PROFILE.email}\`.`,
      ...TO_PROJECTS,
    };
  }
  if (ASKS_TECH.test(q)) {
    return { reply: `The ${name} uses ${project.technologies.join(", ")}.`, ...TO_PROJECTS };
  }
  if (ASKS_MORE.test(q)) {
    return { reply: `Here's a closer look at the ${name}:\n\n${bullets(project.features)}`, ...TO_PROJECTS };
  }
  return {
    reply: `**${project.title}**\n\n${project.shortDescription}\n\nBuilt with ${project.technologies.join(", ")}.`,
    ...TO_PROJECTS,
  };
}

function describeProjects(q: string): NovaQueryResult {
  if (ASKS_TECH.test(q)) {
    return {
      reply: `Here's what each project uses:\n\n${bullets(
        PROJECTS_DATA.map((p) => `**${p.title}:** ${p.technologies.join(", ")}`)
      )}`,
      ...TO_PROJECTS,
    };
  }
  return {
    reply: `Dhaneshwaran's portfolio has **${PROJECTS_DATA.length} projects**:\n\n${PROJECTS_DATA.map(
      (p, i) => `${i + 1}. **${p.title}** (${p.technologies.slice(0, 3).join(", ")})`
    ).join("\n")}\n\nWhich one would you like to hear about?`,
    ...TO_PROJECTS,
  };
}

function describeInternship(q: string): NovaQueryResult {
  const { role, company, period, highlights, technologies } = NOVA_INTERNSHIP;
  const action = { actionLabel: "View Experience", actionTarget: "experience" };
  if (ASKS_TECH.test(q)) {
    return { reply: `For that internship, the portfolio lists ${technologies.join(", ")}.`, ...action };
  }
  return {
    reply: `Dhaneshwaran was a **${role}** at **${company}** from ${period}.\n\n${bullets(highlights)}`,
    ...action,
  };
}

function describeSecurity(q: string): NovaQueryResult {
  if (/\b(?:projects?|built|build|made)\b/.test(q)) {
    return {
      reply: `The security project is **${HONEYPOT.title}**, built with a teammate for a course. ${HONEYPOT.shortDescription}\n\nHis security background itself is academic, through his Cyber Security specialization.`,
      ...TO_PROJECTS,
    };
  }
  return {
    reply: `Cyber Security is Dhaneshwaran's degree specialization. It covers four areas:\n\n${bullets(
      NOVA_SECURITY_DOMAINS.map((d) => `**${d.title}:** ${d.topics}`)
    )}`,
    actionLabel: "View Cybersecurity",
    actionTarget: "cybersecurity",
  };
}

function describeSkills(): NovaQueryResult {
  return {
    reply: `Here's Dhaneshwaran's toolkit:\n\n${bullets(
      Object.entries(NOVA_SKILLS).map(([group, items]) => `**${group}:** ${items.join(", ")}`)
    )}`,
    actionLabel: "View Skills",
    actionTarget: "skills",
  };
}

const ALL_SKILLS = [
  ...new Set([...Object.values(NOVA_SKILLS).flat(), ...PROJECTS_DATA.flatMap((p) => p.technologies)]),
];

/** "Does he know Python?" answered only from what is listed; anything else is not confirmed */
function answerSkillCheck(q: string, original: string): NovaQueryResult | undefined {
  const asked = q.match(
    /\b(?:he|you|dhanesh\w*) (?:also )?(?:know|knows|use|uses|familiar with|good at|worked? with|have experience (?:with|in|of)|has experience (?:with|in|of)) (.+?)[?.! ]*$/
  )?.[1];
  // "what did he use for that" is a follow-up, not a skill name
  if (!asked || /\b(?:it|that|this|those|these|them|for|in|there)\b/.test(asked)) return undefined;

  const action = { actionLabel: "View Skills", actionTarget: "skills" };
  const found = ALL_SKILLS.filter((skill) => {
    const name = skill.toLowerCase().replace(/ \(.*\)$/, "").replace(/(?<=html|css)\d$/, "");
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\.js$/, "(?:\\.?js)?");
    return new RegExp(`(?<![\\w+#.])${escaped}\\d?(?![\\w+#])`).test(asked);
  });
  if (!found.length) {
    const start = original.toLowerCase().indexOf(asked);
    const asTyped = start >= 0 ? original.slice(start, start + asked.length) : asked;
    return { reply: `His portfolio doesn't mention ${asTyped}, so I can't confirm that.`, ...action };
  }
  const usedIn = PROJECTS_DATA.filter((p) => p.technologies.some((t) => found.includes(t)));
  return {
    reply:
      `Yes, ${listOf(found.map((s) => `**${s}**`))} ${found.length > 1 ? "are" : "is"} in his portfolio.` +
      (usedIn.length ? ` Used in: ${listOf(usedIn.map((p) => p.title))}.` : ""),
    ...action,
  };
}

/** Topics that can be recognised from the question alone */
function answerFromKeywords(q: string, original: string): NovaQueryResult | undefined {
  if (/^(?:hi|hello|hey|good (?:morning|afternoon|evening))(?: there| nova)?[!. ]*$/.test(q)) {
    return { reply: "Hi! What would you like to know about Dhaneshwaran?" };
  }
  if (/^(?:thanks?|thank you|great|cool|nice|ok|okay)\b[\w ]{0,16}[!. ]*$/.test(q)) {
    return { reply: "Happy to help. Anything else you'd like to know?" };
  }
  if (/\b(?:do you|can you) remember\b|\b(?:last time|yesterday|earlier (?:visit|session))\b/.test(q)) {
    return { reply: "No, I can only see this chat. Nothing is kept once you reload or leave the page." };
  }
  if (/\b(?:who are you|(?:what|who) is nova|what can you do)\b/.test(q)) {
    return {
      reply: "I'm **NOVA**, the assistant for Dhaneshwaran's portfolio. Ask me about his projects, skills, internship or cybersecurity studies, or tell me which section to open.",
    };
  }
  if (/\b(?:who is (?:dhanesh\w*|he)|introduce|bio|about (?:him|you|dhanesh\w*))\b/.test(q) || q === "about") {
    return {
      reply: `**${NOVA_PROFILE.name}** is a ${NOVA_PROFILE.role} and Computer Science student at **${NOVA_PROFILE.institution}**, specializing in ${NOVA_PROFILE.specialization} and graduating in ${NOVA_PROFILE.expectedGraduation}.\n\nHe builds full-stack web apps, interned at Altruisty Innovation, and is open to developer roles and internships.`,
      actionLabel: "View About",
      actionTarget: "about",
    };
  }
  if (/\bwhy (?:should|would) (?:i|we|anyone) hire\b/.test(q)) {
    return {
      reply: `Going by his portfolio: he has built web and AI projects, completed a full-stack internship at Altruisty Innovation, and brings a ${NOVA_PROFILE.specialization} specialization to the way he builds. The projects are the best evidence, so I'd start there.`,
      ...TO_PROJECTS,
    };
  }
  if (/\bwhere (?:does (?:he|dhanesh\w*) (?:live|stay|come from)|is (?:he|dhanesh\w*)(?! study))\b|\b(?:location|based in)\b/.test(q)) {
    return { reply: `He's based in ${NOVA_PROFILE.location}.` };
  }
  if (/\b(?:awards?|achievements?|hackathons?|certificat\w*|certified)\b/.test(q)) {
    return {
      reply: `His portfolio doesn't list any awards or certifications. What it does show is a 7.9 CGPA and ${NOVA_PROFILE.leetcode}.`,
    };
  }
  if (!projectNamedIn(q) && /\b(?:education|college|university|degree|stud(?:y|ies|ying)|student|graduat\w*|c?gpa|grades?|marks)\b/.test(q)) {
    return {
      reply: `He's studying for a **${NOVA_PROFILE.degree}** with a ${NOVA_PROFILE.specialization} specialization at **${NOVA_PROFILE.institution}**, Chennai. So far: ${NOVA_PROFILE.academicRecord}. He expects to graduate in ${NOVA_PROFILE.expectedGraduation}.`,
      actionLabel: "View Experience",
      actionTarget: "experience",
    };
  }
  if (/\b(?:altruisty|intern(?:ship|ed)?)\b/.test(q)) return describeInternship(q);

  const project = projectNamedIn(q);
  if (project) return describeProject(project, q);

  if (/\b(?:cyber\w*|security|crypto\w*|owasp|defensive|networks?|networking|forensics?)\b/.test(q)) {
    return describeSecurity(q);
  }

  const skillCheck = answerSkillCheck(q, original);
  if (skillCheck) return skillCheck;

  if (/\b(?:projects?|built|what did you make)\b/.test(q)) return describeProjects(q);
  if (/\b(?:github|linkedin)\b/.test(q)) {
    if (q.includes("github") && q.includes("linkedin")) {
      return {
        reply: `**GitHub:** [${GITHUB_URL.replace("https://", "")}](${GITHUB_URL})\n\n**LinkedIn:** ${LINKEDIN_URL ?? "not listed yet"}\n\nYou can also email him at \`${NOVA_PROFILE.email}\`.`,
        actionLabel: "Go to Contact",
        actionTarget: "contact",
      };
    }
    const url = q.includes("linkedin") ? LINKEDIN_URL : GITHUB_URL;
    const site = q.includes("linkedin") ? "LinkedIn" : "GitHub";
    return {
      reply: url
        ? `You can find him on ${site} at [${url.replace("https://", "")}](${url}).`
        : `His portfolio doesn't list a ${site} profile yet. The best way to reach him is \`${NOVA_PROFILE.email}\`.`,
      actionLabel: "Go to Contact",
      actionTarget: "contact",
    };
  }
  if (/\b(?:contact|e-?mail|hire|hiring|reach|get in touch|message|available|availability)\b/.test(q)) {
    return {
      reply: `Email is the most direct way: \`${NOVA_PROFILE.email}\`\n\nHe's open to Full Stack and Software Developer roles, internships and collaborations.`,
      actionLabel: "Go to Contact",
      actionTarget: "contact",
    };
  }
  if (/\b(?:age|how old|birthday|born|phone|mobile number|whatsapp|address|salary|hobb(?:y|ies)|family|parents|girlfriend|boyfriend|married|religion|school)\b/.test(q)) {
    return {
      reply: `That isn't something his portfolio shares, so I can't say. For anything personal, it's best to ask him directly at \`${NOVA_PROFILE.email}\`.`,
    };
  }
  if (/\b(?:experience|jobs?|worked|work)\b/.test(q)) return describeInternship(q);
  if (/\b(?:skills?|tech\w*|stack|languages?|python|javascript|node|databases?|sql)\b/.test(q)) return describeSkills();
  return undefined;
}

const REFERS_BACK =
  /\b(?:live demo|demo|repo(?:sitory)?|source code)\b|\b(?:it|its|that|this|those|these|them|the project|the internship)\b|^(?:and |so )?(?:tell me |say |any(?:thing)? )?(?:more|why|go deeper|elaborate|what about|how about|features?|(?:what |which )?tech\w*)\b/;
const NAMES_A_TOPIC =
  /\b(?:altruisty|intern(?:ship)?|cyber\w*|security|crypto\w*|contact|e-?mail|hire|college|degree|c?gpa|skills|projects|experience)\b/;

/** "What technologies does it use?", "tell me more", "those technologies" */
function answerFollowUp(q: string, topic: Topic | undefined): NovaQueryResult | undefined {
  if (!topic || !REFERS_BACK.test(q) || projectNamedIn(q)) return undefined;
  const named = NAMES_A_TOPIC.exec(q)?.[0];
  // "that internship" still refers back; "what about security" is a new subject
  if (named && !(topic.kind === "internship" && named.startsWith("intern"))) return undefined;
  switch (topic.kind) {
    case "project":
      return describeProject(topic.project, q);
    case "projects":
      return describeProjects(q);
    case "internship":
      return describeInternship(q);
    case "security":
      return describeSecurity(q);
    case "skills":
      return describeSkills();
  }
}

// "How does TLS work?" asks about technology in general, not about Dhaneshwaran
const GENERAL_QUESTION = /^(?:what(?:'s| is| are| does)|how (?:do|does|is|are)|explain|define|why (?:is|are|do|does)|difference)\b/;
const SECURITY_CONCEPT =
  /\b(?:cyber\w*|security|crypto\w*|encrypt\w*|hash(?:ing)?|tls|ssl|pki|firewalls?|zero trust|owasp|xss|csrf|sql injection|forensics?|mitre)\b/;
const ABOUT_THE_PORTFOLIO =
  /\b(?:he|his|him|you|your|dhanesh\w*|nova|projects?|skills?|intern\w*|altruisty|experience|contact|email|portfolio|portal|website|intro|hologra\w*|c?gpa|degree|college|stack)\b/;

/**
 * Intelligent local intent parser for NOVA assistant.
 * Handles navigation commands, portfolio questions and simple follow-ups.
 */
export function processNovaQuery(query: string, history: NovaHistoryItem[] = []): NovaQueryResult {
  // 1. Explicit navigation commands only; a section keyword alone is not enough
  const section = detectNavigation(query);
  if (section) return NAVIGATION_RESULTS[section];

  const q = query
    .trim()
    .toLowerCase()
    .replace(/\u2019/g, "'")
    // "not the rice one, the honeypot one" is about the honeypot one
    .replace(/\bnot (?:the |that )?\w+(?: one| project| website)?\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // 2. References to earlier messages, then the question on its own
  const topic = findTopic(history);
  const positioned = projectByPosition(q, topic);
  if (positioned) return describeProject(positioned, q);

  const followUp = answerFollowUp(q, topic);
  if (followUp) {
    const lastReply = history.findLast((item) => item.role === "nova")?.text;
    return lastReply === followUp.reply
      ? { ...followUp, reply: `That's everything the portfolio says about it. For more, you can ask him at \`${NOVA_PROFILE.email}\`.` }
      : followUp;
  }

  // Without Gemini there is no general explanation to give, so say so
  if (GENERAL_QUESTION.test(q) && !ABOUT_THE_PORTFOLIO.test(q)) {
    return SECURITY_CONCEPT.test(q)
      ? {
          ...describeSecurity(q),
          reply: `I can't give a general explanation right now, but I can tell you how it fits his background. ${describeSecurity("").reply}`,
        }
      : {
          reply: "I can't answer general technical questions right now, but I can still tell you about Dhaneshwaran's **projects**, **skills**, **internship** or **cybersecurity studies**.",
          matched: false,
        };
  }

  const answer = answerFromKeywords(q, query);
  if (answer) return answer;

  // 3. Nothing matched
  return {
    reply: "I don't have a good answer for that one. I can tell you about Dhaneshwaran's **projects**, **skills**, **internship**, **cybersecurity studies** or **how to reach him**.",
    matched: false,
  };
}
