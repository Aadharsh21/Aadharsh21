/**
 * Every fact on the site lives here. Update the site by editing this file.
 * Sources: Aadharsh's resume (Dec 14, 2026), his repos and the Flight AA21 plan.
 * Rules: no invented numbers, no em dashes, no phone, GPA, visa or teammates' names.
 */

export const person = {
  name: "Aadharsh Arunn",
  nameLines: ["Aadharsh", "Arunn"],
  intro:
    "Computer Systems Engineering at ASU, May 2027. I build full-stack products and AI developer tools.",
  availability: "Available full time from summer 2027.",
  email: "aadharsharunn07@gmail.com",
  links: {
    github: "https://github.com/Aadharsh21",
    linkedin: "https://www.linkedin.com/in/aadharsh-arunn",
    source: "https://github.com/Aadharsh21/Aadharsh21",
    // Profile for now. A profile can't be embedded; the cabin embeds a playlist once he picks one.
    spotify: "https://open.spotify.com/user/31jjfwe25fjgkwriluzgwtxiwvry",
  },
  resume: {
    href: "/Aadharsh_Arunn_Resume.pdf",
    fileName: "Aadharsh_Arunn_Resume.pdf",
  },
  flight: "AADHARSH",
  route: ["Madurai", "Dubai", "Tempe"],
} as const;

/** Departures board rows. Times are launch months; his own flight shows the visitor's own clock. */
export type BoardRow = {
  id: string;
  time: string;
  flight: string;
  destination: string;
  status: string;
  tone: "departed" | "arrived" | "boarding";
  /** Plain sentence for screen readers. */
  spoken: string;
};

export const boardRows: BoardRow[] = [
  {
    id: "mutagate",
    time: "NOV 2026",
    flight: "MUTAGATE",
    destination: "NPM REGISTRY",
    status: "DEPARTED",
    tone: "departed",
    spoken: "Mutagate, shipped to the npm registry in November 2026.",
  },
  {
    id: "reflex",
    time: "NOV 2026",
    flight: "REFLEX",
    destination: "CLAUDE CODE",
    status: "DEPARTED",
    tone: "departed",
    spoken: "Reflex, shipped as a Claude Code plugin in November 2026.",
  },
  {
    id: "stealz",
    time: "OCT 2026",
    flight: "STEALZ",
    destination: "GOSTEALZ.COM",
    status: "DEPARTED",
    tone: "departed",
    spoken: "Stealz, live at gostealz.com since October 2026.",
  },
  {
    id: "villagehacks",
    time: "NOV 2026",
    flight: "SUBSAFE",
    destination: "VILLAGEHACKS",
    status: "3RD PLACE",
    tone: "arrived",
    spoken: "SubSafe at VillageHacks, November 2026: arrived, 3rd place.",
  },
  {
    id: "aa21",
    time: "NOW",
    flight: "AADHARSH",
    destination: "YOUR TEAM",
    status: "BOARDING",
    tone: "boarding",
    spoken: "Aadharsh to your team: boarding now. Full time from summer 2027.",
  },
];

export const boardColumns = {
  time: { label: "DEP", width: 8 },
  flight: { label: "FLIGHT", width: 8 },
  destination: { label: "DESTINATION", width: 12 },
  status: { label: "STATUS", width: 9 },
} as const;

/** The nine chapters, in flight order. Phase, place and altitude feed the status pill. */
export const chapters = [
  { id: "departures", label: "Departures", phase: "AT GATE", place: "MADURAI", alt: 0, seatbelt: true, sky: "night" },
  { id: "takeoff", label: "Takeoff", phase: "TAKEOFF", place: "MADURAI", alt: 0, seatbelt: true, sky: "night" },
  { id: "climb", label: "Dubai", phase: "CLIMBING", place: "OVER DUBAI", alt: 18400, seatbelt: true, sky: "midnight" },
  { id: "cruise", label: "ASU and Boeing", phase: "CRUISE", place: "OVER TEMPE", alt: 36000, seatbelt: false, sky: "day" },
  { id: "manifest", label: "Projects", phase: "CRUISE", place: "OVER TEMPE", alt: 36000, seatbelt: false, sky: "cloud" },
  { id: "stopovers", label: "Hackathons", phase: "CRUISE", place: "STOPOVERS", alt: 36000, seatbelt: false, sky: "midnight" },
  { id: "skills", label: "Skills", phase: "CRUISE", place: "OVER TEMPE", alt: 36000, seatbelt: false, sky: "day" },
  { id: "cabin", label: "Off duty", phase: "CRUISE", place: "CABIN", alt: 36000, seatbelt: false, sky: "midnight" },
  { id: "landing", label: "Contact", phase: "LANDING", place: "YOUR TEAM", alt: 0, seatbelt: true, sky: "night" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

/** Attributes the flight director reads from each chapter section. */
export function chapterAttrs(id: ChapterId, scene = false) {
  const c = chapters.find((x) => x.id === id)!;
  return {
    id: c.id,
    "data-chapter": c.id,
    "data-sky": c.sky,
    "data-phase": c.phase,
    "data-place": c.place,
    "data-alt": c.alt,
    "data-seatbelt": c.seatbelt ? "on" : "off",
    ...(scene ? { "data-scene": "true" } : {}),
  };
}

export const origin = {
  born: "Born in Madurai, India.",
};

export const dubai = {
  heading: "Grew up in Dubai",
  school: "The Millennium School Dubai, class of 2023.",
  languages: "Speaks English, Tamil and Hindi.",
  waypoints: [
    {
      id: "biotech",
      role: "Biotech research intern",
      org: "Manipal University Dubai",
      when: "Summer 2023",
      text: "Worked with researchers studying organic, plant-derived compounds for anticancer potential, and ran the full lab workflow myself, through to PCR.",
    },
    {
      id: "bank",
      role: "Full Stack Developer Intern",
      org: "Bank of Sharjah",
      when: "June to August 2025",
      text: "Built a live fixed deposit and FX rates feature end to end, SQL Server/Oracle to app screens, for every account holder. Replaced restart-to-refresh with real-time rate updates on screen.",
      note: "Rates shown are an illustration with sample numbers.",
    },
  ],
} as const;

export const education = {
  school: "Arizona State University",
  degree: "B.S.E. Computer Systems Engineering",
  when: "May 2027",
  coursework: [
    {
      group: "Operating systems and low level",
      courses: [
        "CSE 330 Operating Systems",
        "CSE 230 Computer Organization and Assembly Language Programming",
        "CSE 220 Programming for Computer Engineering",
      ],
    },
    { group: "Networks", courses: ["CSE 434 Computer Networks"] },
    {
      group: "Hardware and embedded",
      courses: [
        "EEE 120 Digital Design Fundamentals",
        "CSE 320 Design and Synthesis of Digital Hardware",
        "CSE 325 Embedded Microprocessor Systems",
        "EEE 202 Circuits I",
        "EEE 334 Circuits II (Spring 2027)",
      ],
    },
    {
      group: "Software and languages",
      courses: [
        "CSE 110 Principles of Programming",
        "CSE 205 Object-Oriented Programming and Data Structures",
        "CSE 310 Data Structures and Algorithms",
        "CSE 340 Principles of Programming Languages",
        "CSE 360 Introduction to Software Engineering",
        "CSE 301 Computing Ethics",
      ],
    },
    {
      group: "Capstone",
      courses: ["CSE 423 Systems Capstone Project I", "CSE 424 Systems Capstone Project II (Spring 2027)"],
    },
  ],
} as const;

export const capstone = {
  heading: "Boeing-sponsored capstone",
  role: "Functional safety team member, team of five",
  when: "August 2026 to now",
  text: "Our team generates safety requirements, test specs and test procedures from the Xen hypervisor's C code with the Claude API, then validates each against Boeing-authored references for accuracy and traceability.",
  mine: "I own the Xen arch folder, writing the steering files that guide generation, grouped by similar-file patterns.",
  trace: ["Requirement", "Test", "Procedure"],
  tool: {
    name: "tracegate",
    text: "A CLI and CI gate that enforces traceability, failing the build when a requirement has no linked test.",
    href: "https://github.com/Aadharsh21/tracegate",
  },
} as const;

export const systems = [
  {
    id: "kernel",
    course: "CSE 330",
    title: "Producer-consumer kernel module",
    text: "Added a Linux system call and wrote kernel modules, including a producer-consumer module that passes items through a buffer guarded by semaphores.",
  },
  {
    id: "dht",
    course: "CSE 434",
    title: "Distributed hash table",
    text: "Peer programs that route messages over UDP across two Linux servers.",
  },
  {
    id: "compiler",
    course: "CSE 340",
    title: "Recursive-descent compiler",
    text: "A compiler in C++ with type checking and type inference that turns a line of code into a parse tree.",
  },
] as const;

export type Project = {
  id: string;
  name: string;
  when: string;
  stack: string[];
  summary: string;
  proof: string[];
  links: { label: string; href: string }[];
  copy?: string;
};

export const projects: Project[] = [
  {
    id: "mutagate",
    name: "Mutagate",
    when: "Nov 2026",
    stack: ["TypeScript", "Node.js", "Claude API", "GitHub Actions"],
    summary:
      "A GitHub Action that plants bugs in a pull request and writes a test for each one the suite misses.",
    proof: [
      "98 to 100% of its AI-written tests accepted",
      "About $0.03 and 21 seconds median per real pull request",
      "363 tests, on npm as mutagate-cli",
    ],
    links: [
      { label: "View the repo", href: "https://github.com/Aadharsh21/Mutagate" },
      { label: "View on npm", href: "https://www.npmjs.com/package/mutagate-cli" },
    ],
    copy: "npx mutagate-cli init",
  },
  {
    id: "reflex",
    name: "Reflex",
    when: "Nov 2026",
    stack: ["TypeScript", "Node.js", "SQLite"],
    summary:
      "A Claude Code plugin that turns repeated coding tasks into verified scripts that rerun with zero AI tokens.",
    proof: [
      "85% fewer tokens on a 12-task held-out eval (149K against 991K)",
      "Every held-out run correct",
      "937 tests",
    ],
    links: [{ label: "View the repo", href: "https://github.com/Aadharsh21/reflex" }],
  },
  {
    id: "stealz",
    name: "Stealz",
    when: "Oct 2026",
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL"],
    summary:
      "A price comparison site and Chrome extension that ranks items by true total cost in four countries.",
    proof: [
      "A trust engine that filters fake shops and scores every deal 0 to 100",
      "A Chrome extension",
      "Stays inside a 250-search monthly API limit with a shared Postgres cache",
    ],
    links: [
      { label: "Open gostealz.com", href: "https://gostealz.com" },
      { label: "View the repo", href: "https://github.com/Aadharsh21/Stealz" },
    ],
  },
  {
    id: "keepers",
    name: "Keepers",
    when: "Nov 2026",
    stack: ["React", "TypeScript", "Web Workers", "MediaPipe"],
    summary:
      "An on-device photo culling app that groups bursts and picks the sharpest, open-eyed shot.",
    proof: [
      "About 11 photos a second across 3 Web Workers",
      "Nothing uploaded",
      "100 on every Lighthouse score",
    ],
    links: [
      { label: "Open Keepers", href: "https://keepers-cull.netlify.app" },
      { label: "View the repo", href: "https://github.com/Aadharsh21/Keepers" },
    ],
  },
  {
    // Also its DevHacks stamp in the hackathons chapter; own screen here since Dec 14.
    id: "whoknows",
    name: "WhoKnows",
    when: "Oct 2026, DevHacks",
    stack: ["Python", "AI agents", "Next.js"],
    summary: "A multi-agent system that routes a question to the teammate who knows the answer.",
    proof: ["Cut average wait from 41 to 21 minutes in a 1,050-question simulation", "My idea, built with a teammate"],
    links: [{ label: "View the repo", href: "https://github.com/swadlabs/WhoKnows" }],
  },
];

export const mlProjects = {
  name: "Machine learning projects",
  stack: ["Python", "LightGBM", "scikit-learn"],
  proof: "Cut fraud false alarms from 3,740 to 8 on 284,807 card payments while catching 70 of 94 frauds.",
  links: [
    { label: "Open the live site", href: "https://aadharsh-ml-projects.netlify.app" },
    { label: "View the repo", href: "https://github.com/Aadharsh21/ML-Projects" },
  ],
} as const;

export const hackathons = [
  {
    id: "devhacks",
    event: "DevHacks (Cubbie)",
    when: "Oct 2026",
    entries: [
      {
        project: "WhoKnows",
        text: "Each teammate's AI agent finds who knows what. Cut average wait from 41 to 21 minutes in a 1,050-question simulation.",
        part: "My idea, built with a teammate.",
        href: "https://github.com/swadlabs/WhoKnows",
      },
      {
        project: "Class Concierge",
        text: "Texts or calls you when an ASU class seat opens.",
        part: "Built with a teammate.",
        href: "https://github.com/Aadharsh21/class-concierge",
      },
    ],
    result: null,
  },
  {
    id: "solana",
    event: "MLH Solana Hackathon",
    when: "Nov 2026",
    entries: [
      {
        project: "Mandate",
        text: "A guild game on Solana.",
        part: "I built the Anchor program and NPC logic.",
        href: null,
      },
    ],
    result: null,
  },
  {
    id: "sunhacks",
    event: "sunhacks 9.0",
    when: "Nov 14, 2026",
    entries: [
      {
        project: "Zephyr",
        text: "Computer control by hand gestures through a webcam.",
        part: "I built the core hand-tracking engine, the gesture state machine and the final integration.",
        href: "https://github.com/Rohanb1836/Zephyr_SunHacks",
      },
    ],
    result: null,
  },
  {
    id: "villagehacks",
    event: "VillageHacks, ASU",
    when: "Nov 21 to 22, 2026",
    entries: [
      {
        project: "SubSafe",
        text: "An AI allergen tracker for restaurant kitchens.",
        part: "One of a team of four.",
        href: "https://github.com/swayamvinod8/SubSafe",
      },
    ],
    result: "3rd place",
  },
] as const;

export const skills = [
  {
    group: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C", "C++", "C#", "SQL", "Verilog", "HTML/CSS"],
  },
  {
    group: "Web and back end",
    items: ["React", "Next.js", "Node.js", "REST APIs", "PostgreSQL", "SQL Server", "Oracle", "Tailwind CSS", "Chrome extensions"],
  },
  {
    group: "AI and ML",
    items: ["Claude API", "AI agents", "Prompt engineering", "scikit-learn", "LightGBM", "pandas", "NumPy", "TensorFlow/Keras"],
  },
  {
    group: "Systems and tools",
    items: ["Linux", "Kernel modules", "Embedded C", "FPGA", "Git/GitHub", "GitHub Actions CI", "Vitest", "Wireshark", "Vercel"],
  },
] as const;

/**
 * Where each tool was used, for the crew card's "tap a tool" detail. Only places that are on
 * record: project stacks, the bank internship, the capstone and the coursework diagrams.
 * A tool left out here shows on the card without a detail. href points to the chapter.
 */
type Use = { label: string; href?: string };
const P = (id: string, label: string): Use => ({ label, href: `#p-${id}` });
const BANK: Use = { label: "Bank of Sharjah", href: "#climb" };
const BOEING: Use = { label: "Boeing capstone", href: "#cruise" };
const SITE: Use = { label: "this site" };
export const skillUse: Record<string, Use[]> = {
  Python: [P("whoknows", "WhoKnows"), { label: "ML projects", href: "#pm-ml-h" }, { label: "tracegate", href: "#cruise" }],
  TypeScript: [P("mutagate", "Mutagate"), P("reflex", "Reflex"), P("stealz", "Stealz"), P("keepers", "Keepers"), SITE],
  C: [{ label: "CSE 330 kernel modules", href: "#cruise" }],
  "C++": [{ label: "CSE 340 compiler", href: "#cruise" }],
  SQL: [BANK, P("stealz", "Stealz")],
  Verilog: [{ label: "ASU hardware courses" }],
  "HTML/CSS": [P("stealz", "Stealz"), P("keepers", "Keepers"), SITE],
  React: [P("stealz", "Stealz"), P("keepers", "Keepers"), SITE],
  "Next.js": [P("stealz", "Stealz"), P("whoknows", "WhoKnows"), SITE],
  "Node.js": [P("mutagate", "Mutagate"), P("reflex", "Reflex")],
  PostgreSQL: [P("stealz", "Stealz")],
  "SQL Server": [BANK],
  Oracle: [BANK],
  "Tailwind CSS": [SITE],
  "Chrome extensions": [P("stealz", "Stealz")],
  "Claude API": [P("mutagate", "Mutagate"), BOEING],
  "AI agents": [P("whoknows", "WhoKnows")],
  "scikit-learn": [{ label: "ML projects", href: "#pm-ml-h" }],
  LightGBM: [{ label: "ML projects", href: "#pm-ml-h" }],
  Linux: [{ label: "CSE 330 kernel modules", href: "#cruise" }, { label: "CSE 434 hash table", href: "#cruise" }],
  "Kernel modules": [{ label: "CSE 330", href: "#cruise" }],
  "Embedded C": [{ label: "ASU hardware courses" }],
  FPGA: [{ label: "ASU hardware courses" }],
  "Git/GitHub": [{ label: "Every project above" }],
  "GitHub Actions CI": [P("mutagate", "Mutagate")],
  Vercel: [SITE],
};

export const offDuty = {
  music: {
    heading: "On rotation",
    artists: ["Drake", "Kendrick Lamar", "J. Cole", "Kanye West", "Travis Scott"],
    played: "Drums in school, plus guitar, electric guitar, bass and keys at school events.",
  },
  football: {
    heading: "Number 21",
    text: "My first jersey number. Attacking midfield or left wing. Liverpool supporter.",
    positions: ["Attacking midfield", "Left wing"],
  },
  photography: { heading: "Photography", text: "My own shots." },
  food: { heading: "Food and places", text: "Food, and exploring places nearby." },
} as const;

export const landing = {
  heading: "Cleared to land on your team",
  text: "Available full time from summer 2027, anywhere in the US or remote.",
  footer: "Designed and built by Aadharsh Arunn.",
} as const;
