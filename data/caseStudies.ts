import type { Project, ProjectImage } from "@/data/projects";

type Detail = { title: string; detail: string };

export type CaseStudy = {
  overview: string[];
  problem: string;
  solution: string;
  /** In the order data moves through the system */
  architecture: Detail[];
  features: Detail[];
  decisions: { challenge: string; decision: string }[];
  results: string[];
  /** Shown when there is no public link, or when a link needs explaining */
  linkNote?: string;
  shots: (ProjectImage & { caption: string })[];
};

/** Written from each project's own code and reports. Loaded only when a case study is opened. */
export const CASE_STUDIES: Record<Project["id"], CaseStudy> = {
  crashvision: {
    overview: [
      "CrashVision AI is a local web dashboard for checking recorded traffic or dashcam video. You upload a file, a fine-tuned YOLOv8s model scores every frame, and the app decides whether those scores add up to an accident event.",
      "The first version dates from June and July 2026. The confirmation logic, job queue, security work and evaluation were added afterwards.",
    ],
    problem:
      "Accidents on recorded footage are usually found by someone watching it. A detector alone does not fix that: it scores single frames, so one confusing frame can look like a crash, and a flickering score can raise the same alert again and again.",
    solution:
      "Treat the model as one input, not the verdict. A separate decision engine looks at a one-second window of frames and confirms an event only when most of them agree on the same place in the picture. Each confirmed event is saved with an evidence frame so that a person can review it.",
    architecture: [
      { title: "Upload", detail: "Flask checks the file type and size, confirms that the video opens, and skips duplicates by SHA-256." },
      { title: "Job queue", detail: "Jobs are stored in SQLite and handled one at a time by a background worker, so uploads wait instead of competing for the model." },
      { title: "Detection", detail: "OpenCV reads the frames and YOLOv8s returns boxes for two classes, Accident and Non Accident." },
      { title: "Decision engine", detail: "Plain Python with no model inside, which makes the confirmation rule easy to test on its own." },
      { title: "Evidence and alerts", detail: "A confirmed event saves a frame, a database record and a log entry. A second worker sends the email." },
      { title: "Dashboard", detail: "History, evidence, job progress and system checks, with charts drawn in Chart.js." },
    ],
    features: [
      { title: "Sustained confirmation", detail: "At least 70% of the frames in a one-second window must pass the threshold, with overlapping boxes. A ten-second cooldown follows each event." },
      { title: "Same rule at any frame rate", detail: "The window is measured in seconds, so 24 fps and 60 fps videos are judged alike." },
      { title: "Alerts that don't block", detail: "Email runs in its own queue with retries, so a slow mail server never holds up video processing." },
      { title: "Limits shown in the app", detail: "The system page states the known false alarms and why no accuracy figure is displayed." },
    ],
    decisions: [
      {
        challenge: "The first rule needed 30 frames in a row, so one missed frame reset the count and the wait depended on the video's frame rate.",
        decision: "Replaced it with a share of frames inside a one-second window, plus a check that the boxes stay in the same place.",
      },
      {
        challenge: "The model's validation scores looked excellent, which made them worth questioning.",
        decision: "Audited the training set. About 81% of the validation and test images had a near-copy in the training images, so those scores are not presented as accuracy.",
      },
      {
        challenge: "Sending an alert during processing tied the video job to the mail server.",
        decision: "Moved alerts into a stored queue with their own worker, retry limits and a clear sent, failed or skipped state.",
      },
    ],
    results: [
      "This is a prototype that runs locally on uploaded files. It does not watch live cameras or contact emergency services.",
      "In a four-clip check it confirmed an event in both staged crash clips, and also raised a false event in both normal clips. Four clips are far too few to estimate real-world accuracy.",
      "The audit points to a likely cause: about 99% of the training images contain an accident, so the model has seen very little ordinary traffic. The next step is a better balanced, relabelled dataset.",
    ],
    linkNote: "The source code for this project isn't public.",
    shots: [
      {
        src: "/projects/crashvision-overview.webp",
        alt: "CrashVision AI dashboard overview",
        caption: "Overview after processing one test clip. The road scene is an illustration, not footage.",
      },
      {
        src: "/projects/crashvision-system.webp",
        alt: "System page with health checks, confirmation rule and known limitations",
        caption: "The system page explains how an event is confirmed and lists known limitations.",
      },
      {
        src: "/projects/crashvision-jobs.webp",
        alt: "Processing jobs table with one completed job",
        caption: "The job queue, with all 299 frames of the test clip processed.",
      },
    ],
  },

  "permission-portal": {
    overview: [
      "The Student Permission Portal moves college leave requests online. A student submits the reason, their attendance and a permission letter. The instructor reviews it, and only approved requests reach the head of department.",
    ],
    problem:
      "Paper letters and email threads get lost between a student, an instructor and a head of department. The student cannot see where a request is, and afterwards nobody can easily show who approved what.",
    solution:
      "Give every request one record with two separate decisions on it. Each person sees only the step that is waiting for them, the student can follow the status, and each action is written to an activity log.",
    architecture: [
      { title: "Sign-in", detail: "Flask checks the password hash and role, then opens the matching dashboard." },
      { title: "Request", detail: "The student's form and letter are saved. The request starts as pending for both reviewers." },
      { title: "Instructor review", detail: "The instructor approves or rejects. Rejected requests stop here." },
      { title: "Final review", detail: "The head of department sees only requests that the instructor approved." },
      { title: "Activity log", detail: "Every submission, decision and history deletion is added to a hash-linked table in SQLite." },
    ],
    features: [
      { title: "Three dashboards", detail: "Students, instructors and the head of department each have their own page and permissions." },
      { title: "Letters attached", detail: "The permission letter stays with its request, and reviewers open it from the same card." },
      { title: "Checkable history", detail: "The log page recalculates every hash and reports whether the chain is still intact." },
      { title: "Safer sign-in", detail: "Passwords are hashed with scrypt, and older plain-text demo passwords are converted automatically." },
    ],
    decisions: [
      {
        challenge: "A status column shows the latest decision but not how it was reached, or whether someone edited it later.",
        decision: "Added a log in which every entry includes the hash of the one before it. Changing an old entry breaks the chain from that point.",
      },
      {
        challenge: "The app calls this log a blockchain, which can suggest more than it does.",
        decision: "To be precise: it is one database that makes edits visible. It is not distributed, and it cannot prevent them.",
      },
      {
        challenge: "The project had to be simple to run and demonstrate.",
        decision: "Used Flask with SQLite and server-rendered pages, so it needs no separate database server or build step.",
      },
    ],
    results: [
      "The full path works from submission to final approval, and it runs locally with demo accounts.",
      "It has not been deployed at a college. Before real use it needs proper accounts, sign-in checks on uploaded letters and CSRF protection.",
    ],
    linkNote: "The current version isn't published yet.",
    shots: [
      {
        src: "/projects/portal-instructor.webp",
        alt: "Instructor dashboard with one pending request and a history list",
        caption: "The instructor's queue, shown with demo requests.",
      },
      {
        src: "/projects/portal-student.webp",
        alt: "Student leave request form with status of earlier requests below",
        caption: "The student's form, with the status of earlier requests underneath.",
      },
      {
        src: "/projects/portal-ledger.webp",
        alt: "Activity log with a verified hash chain and linked entries",
        caption: "The activity log. Each entry carries the hash of the previous one.",
      },
    ],
  },

  "rice-export": {
    overview: [
      "A multi-page website for a rice export business in Tamil Nadu. Buyers can browse rice varieties and send a bulk inquiry. The owner manages the catalogue and follows up on inquiries from a private dashboard.",
    ],
    problem:
      "An export business needs more than a brochure page. Listings change, buyers ask for quantities and destinations, and the owner should not have to edit code to keep up.",
    solution:
      "One Express application serves both sides: a fast, server-rendered public site, and an owner area where products, photos and inquiries can be managed in the browser.",
    architecture: [
      { title: "Public pages", detail: "Express renders the home, products, export and contact pages with EJS templates." },
      { title: "Inquiry form", detail: "A submission is saved first. The buyer then gets a WhatsApp link with the details already filled in." },
      { title: "SQLite database", detail: "Products and inquiries live in two tables, accessed through prepared statements." },
      { title: "Owner dashboard", detail: "Products can be added, edited and deleted, and inquiries move through new, contacted, quoted and closed." },
      { title: "Notifications", detail: "Nodemailer can email the owner. If email isn't set up, the inquiry is still saved." },
    ],
    features: [
      { title: "Catalogue management", detail: "Each product holds a price, moisture and broken percentage, with up to eight photos of 5 MB each." },
      { title: "Inquiry tracking", detail: "The owner can filter by status and keep notes on each buyer." },
      { title: "Protected owner area", detail: "Scrypt password checks, signed cookies, CSRF tokens and a 15-minute block after five failed logins." },
      { title: "Responsive pages", detail: "Animated page transitions and product cards that adapt from phones to desktops." },
    ],
    decisions: [
      {
        challenge: "The first version kept products and inquiries in JSON files, which are easy to damage when two writes overlap.",
        decision: "Moved to SQLite and added a one-time import, so existing JSON entries carry over on the first start.",
      },
      {
        challenge: "A mail failure could have lost a buyer's inquiry.",
        decision: "The inquiry is stored before any email is attempted, and a failed email is only logged.",
      },
      {
        challenge: "The owner area is reachable by anyone who finds the address.",
        decision: "Added login limits, expiring sessions and CSRF checks on owner forms, using Node's built-in crypto module.",
      },
    ],
    results: [
      "The site is online on Render's free tier.",
      "Free hosting has two effects: the first visit after a quiet period can take up to a minute, and stored data does not survive a restart, so the live product list can appear empty.",
      "Trade figures and certifications on the live site are the business's own content. They are not results of this project.",
    ],
    linkNote: "The source code isn't public. The live site may take up to a minute to wake.",
    shots: [
      {
        src: "/projects/rice-home.webp",
        alt: "Rice export website home page headline over a paddy field",
        caption: "The live home page.",
      },
      {
        src: "/projects/rice-products.webp",
        alt: "Product cards for raw paddy and aged basmati rice",
        caption: "The catalogue, running locally with the project's sample products.",
      },
      {
        src: "/projects/rice-admin.webp",
        alt: "Owner dashboard with a form for new products and the current listings",
        caption: "The owner dashboard, running locally with sample products.",
      },
    ],
  },

  honeypot: {
    overview: [
      "A honeypot is a decoy machine that exists to be attacked. This project decides where to put a small number of them, using a graph of the network and classic AI methods instead of machine learning.",
      "It was built by a team of two for the Foundations of AI course at Rajalakshmi Engineering College.",
    ],
    problem:
      "Decoys are often placed by intuition. With a limited budget, one in the wrong place never meets an attacker, and two placed side by side waste effort.",
    solution:
      "Predict the likely routes from an entry point to a critical target, then search for the placement that covers the most routes within a budget and a minimum distance between decoys. A simulated attacker then walks the route to show what each decoy would see.",
    architecture: [
      { title: "Network model", detail: "Hosts and links are read from CSV into a NetworkX graph. Weaker links cost less to cross." },
      { title: "Path prediction", detail: "BFS, DFS, uniform-cost, A* and bidirectional search run on the same graph for comparison." },
      { title: "Placement solver", detail: "Backtracking search with forward checking, limited by budget and spacing." },
      { title: "Attack simulation", detail: "A seeded walk along the route generates interaction data at each honeypot." },
      { title: "Rule engine", detail: "Forward chaining over a small rule set labels the interaction and records which rules fired." },
      { title: "Interface", detail: "A Streamlit app, and a React dashboard served by a small Python API." },
    ],
    features: [
      { title: "Written by hand", detail: "The search algorithms, constraint solver and rule engine don't rely on library solvers." },
      { title: "Explainable results", detail: "Each step keeps a trace, so you can read why a host was chosen or an event labelled." },
      { title: "Adjustable scenarios", detail: "Entry point, target, budget and spacing can all be changed in the interface." },
      { title: "Your own network", detail: "The Streamlit app accepts other host and link files in the same format." },
    ],
    decisions: [
      {
        challenge: "The shortest route isn't always the easiest one for an attacker.",
        decision: "Gave each link a cost based on how vulnerable it is. On the sample network the cheapest route is one hop longer than the shortest.",
      },
      {
        challenge: "Checking every combination of hosts grows quickly.",
        decision: "Tried the hosts on the most predicted routes first, and removed nearby hosts as soon as a placement ruled them out.",
      },
      {
        challenge: "A placement that sounds sensible still needs something to be compared with.",
        decision: "Added a random placement of the same size as a baseline, and showed both results side by side.",
      },
    ],
    results: [
      "On the 14-host sample network, three honeypots covered all five predicted routes.",
      "The random baseline also touched every route on that small network, so the sample does not prove an advantage there. The solver's decoys did make up more of each route: 30.5% of its hosts against 21.9%.",
      "It is a simulation on sample data and has not been tested on a real network.",
    ],
    linkNote: "The live site may take up to a minute to wake.",
    shots: [
      {
        src: "/projects/honeypot-topology.webp",
        alt: "Network graph with the lowest-cost attack route and three honeypots",
        caption: "The lowest-cost route in violet, with the three chosen honeypots in green.",
      },
      {
        src: "/projects/honeypot-paths.webp",
        alt: "Five algorithms with their routes, costs and expanded nodes",
        caption: "All five search algorithms on the same entry point and target.",
      },
      {
        src: "/projects/honeypot-evaluation.webp",
        alt: "Evaluation table comparing the solver with a random baseline",
        caption: "The comparison with a random placement, including the tie on engagement.",
      },
    ],
  },

  portfolio: {
    overview: [
      "The site you are on. It opens with a real-time 3D scene, hands over to a normal, readable page, and includes NOVA, an assistant that answers questions about the work shown here.",
    ],
    problem:
      "A 3D portfolio can be impressive and still fail the visitor: slow to load, hard to read, and unusable for anyone who prefers less motion.",
    solution:
      "Keep the spectacle to a short intro that can be skipped, and let the page underneath be ordinary HTML. The intro ends by forming the page's own heading, so the two feel like one piece.",
    architecture: [
      { title: "Next.js app", detail: "Renders the page, metadata and the server route for the assistant." },
      { title: "3D scene", detail: "React Three Fiber draws the projector, beam and glass panel with custom GLSL shaders." },
      { title: "Timeline", detail: "One GSAP timeline drives the camera, light and particles from start to hand-over." },
      { title: "Page", detail: "React and Tailwind CSS sections, readable without any 3D." },
      { title: "NOVA", detail: "The browser calls a server route, which calls Gemini. If that fails, a local parser answers instead." },
    ],
    features: [
      { title: "Particle hand-over", detail: "The panel breaks into particles that land on the position of the real page heading." },
      { title: "Skip, replay, reduce", detail: "Visitors can skip or replay the intro. It never plays for people who ask for reduced motion." },
      { title: "Grounded assistant", detail: "NOVA's facts come from the same data files as the page, so the two stay in step." },
      { title: "Protected key", detail: "The Gemini key stays on the server, behind request limits and size checks." },
    ],
    decisions: [
      {
        challenge: "The heading jumped slightly when the 3D scene gave way to the page.",
        decision: "Measured the real heading for the particle targets, and kept the page width fixed during the intro.",
      },
      {
        challenge: "Weaker graphics hardware can struggle with reflections and bloom.",
        decision: "The scene picks a quality level for the screen size and lowers its resolution if the frame rate drops.",
      },
      {
        challenge: "An assistant about a real person must not make things up.",
        decision: "It is told to use only the listed facts, and to say so when the portfolio doesn't mention something.",
      },
    ],
    results: [
      "The site is live, and its source code is public.",
      "It is still being improved section by section.",
    ],
    shots: [
      {
        src: "/projects/portfolio-intro.webp",
        alt: "Holographic panel floating above the projector during the intro",
        caption: "The intro, rendered live in the browser.",
      },
      {
        src: "/projects/portfolio-nova.webp",
        alt: "NOVA assistant open next to the first screen",
        caption: "NOVA, open beside the first screen.",
      },
    ],
  },
};
