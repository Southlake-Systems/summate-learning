/**
 * Full detail-page content for each course.
 * Copy follows the course detail briefs for the Full-Stack, DevOps and
 * Forward Deployed Engineer programmes (Batch 1, 10 January 2027).
 */

import { BATCH_START, SEATS_LINE } from "./batch";
import { placementFaqs } from "./placement";
import { site } from "./siteContent";

export type CourseDetail = {
  seo: { title: string; description: string };
  meta: { label: string; value: string }[];
  lede: string;
  alt: string;
  glance: string;
  outcomes: string[];
  batches: {
    lede: string;
    cards: { tag: string; title: string; points: string[]; highlight?: boolean }[];
    note?: string;
  };
  flow?: {
    title: string;
    lede: string;
    blocks: {
      weeks: string;
      title: string;
      body: string;
      solo?: boolean;
      here?: boolean;
      total?: boolean;
    }[];
    notes: string[];
  };
  phases: {
    title: string;
    lede: string;
    items: { name: string; weeks: string; summary: string; points: string[] }[];
  };
  syllabus: {
    headers: string[];
    rows: string[][];
  };
  /** One set of cards per mode, because online and offline weeks differ. */
  week: { mode: string; items: { title: string; body: string }[] }[];
  /** FDE only: what the role is, in plain words, and the jobs it leads to. */
  role?: {
    title: string;
    body: string;
    roles: string[];
    later: string[];
    note: string;
  };
  /** FDE only: honest guidance for freshers on the path into an FDE role. */
  freshers?: {
    title: string;
    intro: string;
    roles: string;
    edge: string;
    path: string[];
  };
  /** Single courses only: the case for choosing FDE instead, near the top. */
  upsell?: {
    title: string;
    points: string[];
  };
  comparison: { area: string; traditional: string; batch: string }[];
  tools: string[];
  steps: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
};

const batchFaq = {
  q: "When does the course start?",
  a: `Batch 1 starts on ${BATCH_START}. There are ${SEATS_LINE}.`,
};
const noExperienceFaq = {
  q: "Do I need coding experience?",
  a: "No. We start from the basics and send you a warm-up pack before classes begin.",
};
const professionalFaq = {
  q: "Can working professionals join?",
  a: "Yes. The online batch is designed for working professionals, and the Interview Lab is optional.",
};
const upgradeFaq = {
  q: "Can I upgrade to the FDE program?",
  a: "Yes. You can move to the Forward Deployed Engineer program by week 10 and pay only the difference.",
};
const certificateFaq = {
  q: "Will I get a certificate?",
  a: "Yes. You receive a Summate certificate when you complete the weekly deliverables and the final demo.",
};
const costFaq = {
  q: "How much does it cost?",
  a: `Contact us for fee details: call or WhatsApp ${site.phone}. There is an early-bird offer for Batch 1, and instalments are available. Refund terms are shared in writing before you enrol.`,
};
const placementFaq = placementFaqs[0];

const offlineWeek = (days: string) => ({
  mode: "Offline batch",
  items: [
    {
      title: "Learn, then build",
      body: `${days}, in person. Each day is a short lesson followed by guided lab work with a teaching assistant.`,
    },
    {
      title: "Friday build day",
      body: "Code review, a short demo from every learner, and a deliverable added to your GitHub portfolio.",
    },
    {
      title: "Saturday Interview Lab",
      body: "Coding and technical problems one week, mock interviews and resume work the next.",
    },
  ],
});

const labsBetweenSessions = {
  title: "Labs between sessions",
  body: "Finish each lab in your own time, with mentor support, and push your work to GitHub before the next class.",
};

const sundayLab = {
  title: "Sunday lab and Interview Lab",
  body: "An optional Sunday session for extra help, plus interview practice: technical problems one week, mock interviews and resume work the next.",
};

/** Online timetables: Full-Stack and DevOps use different evenings, so FDE online learners can attend both. */
const FS_ONLINE_DAYS = "Monday, Wednesday and Friday";
const DEVOPS_ONLINE_DAYS = "Tuesday, Thursday and Saturday";

const onlineTimetableNote = `Online, Full-Stack runs ${FS_ONLINE_DAYS} and DevOps runs ${DEVOPS_ONLINE_DAYS}. FDE online learners attend both, which is why FDE online runs every evening.`;

const flowNoteFs =
  "You learn alongside FDE learners, on the same project. You can upgrade to FDE by week 10 and pay only the difference.";

const fdeUpsell = (otherCourse: string) => ({
  title: "Want more job options? Look at FDE.",
  points: [
    `FDE includes this course and the ${otherCourse} course, plus AI Engineering, Business Analysis and a project delivered to a real client.`,
    "Taking Full-Stack and DevOps separately takes 26 weeks offline. FDE covers both in 24, because the tracks run side by side.",
    "Already started? You can upgrade to FDE by week 10 and pay only the difference.",
    onlineTimetableNote,
  ],
});

export const fdeAfterSyllabus =
  "FDE learners also cover AI Engineering and deliver a project to a real client.";

const sharedFlowBlocks = {
  fs: {
    weeks: "12 weeks",
    title: "Full-Stack Developer",
    body: "Build complete web apps with React, Node.js, PostgreSQL and AI.",
    solo: true,
  },
  devops: {
    weeks: "14 weeks",
    title: "DevOps Engineer",
    body: "Ship and run them on Azure and AWS with CI/CD, Kubernetes and Terraform.",
    solo: true,
  },
  ai: {
    weeks: "FDE only",
    title: "AI Engineering",
    body: "LLMs, RAG, document AI, agents, MCP, evals and guardrails.",
  },
  ba: {
    weeks: "FDE only",
    title: "Business Analysis & Client Delivery",
    body: "Discovery, solution design, integrations and a real client capstone.",
  },
  total: {
    weeks: "24 weeks",
    title: "Forward Deployed Engineer",
    body: "All four together, at one combined fee.",
  },
};

export const courseDetails: Record<string, CourseDetail> = {
  "ai-augmented-full-stack-developer": {
    seo: {
      title: "AI-Augmented Full-Stack Developer Course",
      description:
        "A 12-week live Full-Stack Developer course in Kochi and online: JavaScript, TypeScript, React, Node.js, PostgreSQL and AI. Batch 1 starts on 10 January 2027.",
    },
    meta: [
      { label: "Duration", value: "12 weeks offline · 16 weeks online" },
      { label: "Mode", value: "Offline (Kochi) · Online" },
      { label: "Batch 1 starts", value: BATCH_START },
    ],
    lede: "Build complete web apps, front to back, with AI as your working tool.",
    alt: "Take it on its own, or as part of the 24-week Forward Deployed Engineer program.",
    glance:
      "You build one real product, ServiceHub, a booking and service-request platform for a local business, and grow it every week. You start from programming basics and finish with a tested, secure, deployed app with an AI feature, plus the engineering habits teams expect from day one.",
    outcomes: [
      "Full-stack foundations: JavaScript, TypeScript, React, Node.js and PostgreSQL",
      "One substantial project built across 12 weeks, in your GitHub portfolio",
      "Engineering workflows: Git, code reviews, testing and deployment",
      "AI as a tool: AI-assisted coding and your first LLM-powered feature",
      "Interview readiness through the weekly Interview Lab and a demo day",
    ],
    batches: {
      lede: "Learn offline in Kochi or online with live classes. Both follow the same syllabus, build the same project and earn the same certificate.",
      cards: [
        {
          tag: "Offline · Kochi",
          title: "12 weeks",
          highlight: true,
          points: ["Monday to Friday, in person", "Labs done in class with a teaching assistant"],
        },
        {
          tag: "Online · Live classes",
          title: "16 weeks",
          points: [
            `${FS_ONLINE_DAYS}, 7:00–9:30 pm, live`,
            "Labs between sessions, with mentor support",
            "Optional Sunday lab and Interview Lab",
            "Best for working professionals and students",
          ],
        },
      ],
      note: "Both batches can join the online Sunday lab for extra help.",
    },
    flow: {
      title: "On its own, or as part of FDE",
      lede: "This course is complete on its own. It is also one of the building blocks of Summate's AI-Augmented Forward Deployed Engineer (FDE) program.",
      blocks: [
        { ...sharedFlowBlocks.fs, here: true },
        sharedFlowBlocks.devops,
        sharedFlowBlocks.ai,
        sharedFlowBlocks.ba,
        sharedFlowBlocks.total,
      ],
      notes: [flowNoteFs],
    },
    phases: {
      title: "Twelve weeks, four phases",
      lede: "One project, ServiceHub, grows every week from a blank page to a deployed, AI-enabled app.",
      items: [
        {
          name: "Foundations",
          weeks: "Weeks 1–3",
          summary: "Think like a programmer and understand how the web works.",
          points: [
            "Programming with JavaScript, HTML and CSS",
            "The DOM, async code and fetching data",
            "HTTP, REST APIs, dev tools and debugging",
          ],
        },
        {
          name: "Full-stack build",
          weeks: "Weeks 4–7",
          summary: "Build ServiceHub, front to back.",
          points: [
            "React and TypeScript front-end",
            "Node.js and Express API",
            "PostgreSQL, SQL and data modelling",
          ],
        },
        {
          name: "Engineering practice",
          weeks: "Weeks 8–10",
          summary: "Make it secure, tested and ready for a team.",
          points: [
            "Authentication, roles, caching and background jobs",
            "Unit, integration and end-to-end testing",
            "Code reviews, team workflows and system design basics",
          ],
        },
        {
          name: "AI & interview readiness",
          weeks: "Weeks 11–12",
          summary: "Add AI and get ready to be hired.",
          points: [
            "AI-assisted coding: when it helps and when it fails",
            "Your first LLM-powered feature",
            "Demo day, mock interviews, portfolio and resume",
          ],
        },
      ],
    },
    syllabus: {
      headers: ["Week", "Topics", "You'll deliver"],
      rows: [
        ["1", "Programming with JavaScript; HTML and CSS", "Personal profile page"],
        ["2", "JavaScript in depth: objects, the DOM, async and fetch", "Interactive page using a public API"],
        ["3", "HTTP, REST APIs, browser dev tools, debugging", "ServiceHub wireframes and API plan"],
        ["4", "React: components, props, state, forms", "ServiceHub front-end screens"],
        ["5", "React routing and data fetching; TypeScript", "ServiceHub UI in TypeScript"],
        ["6", "Node.js and Express REST API in TypeScript", "ServiceHub API"],
        ["7", "PostgreSQL and SQL: modelling, joins, indexes; an ORM", "ServiceHub with a real database"],
        ["8", "Authentication and security; Redis caching and background jobs", "Secure login and email notifications"],
        ["9", "Unit, integration and end-to-end testing", "Test suite running in CI"],
        ["10", "Code reviews, team workflows, deployment, system design basics", "ServiceHub deployed, with a design document"],
        ["11", "AI-assisted coding; LLM API calls and prompting", "AI-powered request summaries"],
        ["12", "Demo day, mock interviews, portfolio and resume", "Final demo and certificate"],
      ],
    },
    week: [
      offlineWeek("Monday to Friday"),
      {
        mode: "Online batch",
        items: [
          {
            title: "Live classes, three evenings",
            body: `${FS_ONLINE_DAYS}, 7:00–9:30 pm. Each session is a short lesson followed by guided lab work.`,
          },
          labsBetweenSessions,
          sundayLab,
        ],
      },
    ],
    upsell: fdeUpsell("DevOps Engineer"),
    comparison: [
      { area: "Coding", traditional: "Copying along with videos", batch: "Short lessons, then 2 hours of guided lab every day" },
      { area: "AI tools", traditional: "Banned, or used as a shortcut", batch: "AI-assisted coding taught openly, plus building an AI feature" },
      { area: "Projects", traditional: "Many small, disconnected demos", batch: "One app that grows every week, with a Friday deliverable" },
      { area: "Engineering practice", traditional: "Code that only works on your laptop", batch: "Pull requests, code reviews, tests in CI and a live deployment" },
      { area: "Interviews", traditional: "A resume template at the end", batch: "Weekly Interview Lab, demo day and a portfolio review" },
    ],
    tools: [
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Redis",
      "Git & GitHub",
      "REST APIs",
      "Jest & Playwright",
      "CI/CD & deployment",
      "AI assistants",
      "LLM APIs",
    ],
    steps: [
      { title: "Apply Online", body: "Fill in a short application. We'll call you to talk through your goals." },
      { title: "Learn Where You Are", body: "Beginners get a warm-up pack and a study buddy. Experienced learners get stretch tasks every week." },
      { title: "Learn and Apply", body: "A short lesson, then a guided lab, with a deliverable every Friday." },
      { title: "Build Your Capability", body: "Grow ServiceHub into a tested, deployed, AI-enabled app." },
      { title: "Take the Next Step", body: "Present at demo day, practise interviews, and move toward your first developer role, or continue into FDE." },
    ],
    faqs: [
      {
        q: "Can I attend offline or online?",
        a: "Yes, either. The offline batch is in Kochi, Monday to Friday, for 12 weeks. The online batch runs Monday, Wednesday and Friday evenings, 7:00–9:30 pm, for 16 weeks.",
      },
      batchFaq,
      noExperienceFaq,
      professionalFaq,
      upgradeFaq,
      certificateFaq,
      costFaq,
      placementFaq,
    ],
  },

  "devops-engineering": {
    seo: {
      title: "AI-Augmented DevOps Engineer Course",
      description:
        "A 14-week live DevOps Engineer course in Kochi and online: Linux, Azure, AWS, CI/CD, Docker, Kubernetes, Terraform and monitoring. Batch 1 starts on 10 January 2027.",
    },
    meta: [
      { label: "Duration", value: "14 weeks offline · 18 weeks online" },
      { label: "Mode", value: "Offline (Kochi) · Online" },
      { label: "Batch 1 starts", value: BATCH_START },
    ],
    lede: "Take apps from code to cloud, then automate, secure and monitor them.",
    alt: "Take it on its own, or as part of the 24-week Forward Deployed Engineer program.",
    glance:
      "DevOps engineers keep software moving from a developer's laptop to production, safely and automatically. Every week you deploy, automate or monitor a real application, ServiceHub, until it runs like a production system. You finish with a team capstone you can show and explain in interviews.",
    outcomes: [
      "Strong foundations in Linux, scripting, networking and Git",
      "Hands-on cloud skills on Azure, with a working view of AWS",
      "Real CI/CD pipelines, containers and Kubernetes deployments you built yourself",
      "Infrastructure as code, monitoring and security built into every pipeline",
      "A production-style team capstone, AZ-900 practice, and weekly interview practice",
    ],
    batches: {
      lede: "Learn offline in Kochi or online with live classes. Both follow the same syllabus, build the same project and earn the same certificate.",
      cards: [
        {
          tag: "Offline · Kochi",
          title: "14 weeks",
          highlight: true,
          points: ["Monday to Friday, in person", "Labs done in class with a teaching assistant"],
        },
        {
          tag: "Online · Live classes",
          title: "18 weeks",
          points: [
            `${DEVOPS_ONLINE_DAYS}, 7:00–9:30 pm, live`,
            "Labs between sessions, with mentor support",
            "Optional Sunday lab and Interview Lab",
            "Best for working professionals and students",
          ],
        },
      ],
      note: "Both batches can join the online Sunday lab for extra help.",
    },
    flow: {
      title: "On its own, or as part of FDE",
      lede: "This course is complete on its own. It is also one of the building blocks of Summate's AI-Augmented Forward Deployed Engineer (FDE) program.",
      blocks: [
        sharedFlowBlocks.fs,
        { ...sharedFlowBlocks.devops, here: true },
        sharedFlowBlocks.ai,
        sharedFlowBlocks.ba,
        sharedFlowBlocks.total,
      ],
      notes: [flowNoteFs],
    },
    phases: {
      title: "Fourteen weeks, five phases",
      lede: "One application, ServiceHub, goes from a single server to an automated, monitored Kubernetes platform.",
      items: [
        {
          name: "Foundations",
          weeks: "Weeks 1–3",
          summary: "The ground every DevOps engineer stands on.",
          points: ["Linux administration", "Bash and Python scripting for automation", "Networking, Nginx, Git and GitHub"],
        },
        {
          name: "Cloud & CI/CD",
          weeks: "Weeks 4–7",
          summary: "Put apps on the cloud and automate how they ship.",
          points: [
            "Azure core services and identity, plus AWS essentials",
            "CI/CD with Jenkins, GitHub Actions and Azure DevOps",
            "Docker and container registries",
          ],
        },
        {
          name: "Kubernetes & infrastructure as code",
          weeks: "Weeks 8–10",
          summary: "Run containers at scale and define infrastructure in code.",
          points: [
            "Kubernetes core objects and troubleshooting",
            "AKS, Helm and GitOps with Argo CD",
            "Terraform",
          ],
        },
        {
          name: "Operate & secure",
          weeks: "Weeks 11–12",
          summary: "Run systems the way production teams do.",
          points: [
            "Ansible and configuration management",
            "Monitoring and alerts with Prometheus, Grafana and Azure Monitor",
            "DevSecOps, SRE basics and AI tools for DevOps",
          ],
        },
        {
          name: "Capstone & interview readiness",
          weeks: "Weeks 13–14",
          summary: "Bring it all together and get ready to be hired.",
          points: [
            "Team capstone: a production platform from commit to monitored release",
            "Demo day and code review",
            "Mock interviews, resume, LinkedIn and portfolio",
          ],
        },
      ],
    },
    syllabus: {
      headers: ["Week", "Topics", "You'll deliver"],
      rows: [
        ["1", "DevOps culture; Linux: files, users, permissions, processes, services", "A secured Linux server"],
        ["2", "Bash scripting; Python essentials for automation", "Backup and health-check script"],
        ["3", "Networking: IP, DNS, TLS, Nginx; Git, GitHub and pull requests", "A site on Nginx managed through pull requests"],
        ["4", "Azure core: VMs, networking, storage, identity, Key Vault", "A 2-tier app on Azure; AZ-900 practice test"],
        ["5", "AWS essentials; CI concepts, build tools, SonarQube, Jenkins", "App on AWS; Jenkins pipeline with a quality gate"],
        ["6", "GitHub Actions and Azure DevOps pipelines, environments, approvals", "A dev → QA → prod pipeline"],
        ["7", "Docker: images, multi-stage builds, Compose, registries", "ServiceHub containerised and pushed from CI"],
        ["8", "Kubernetes core: pods, deployments, services, ingress, storage", "ServiceHub on a local cluster"],
        ["9", "AKS, Helm and GitOps with Argo CD", "ServiceHub on AKS through GitOps"],
        ["10", "Terraform: providers, modules, remote state, pipelines", "Cloud infrastructure as code"],
        ["11", "Ansible; Prometheus, Grafana, Azure Monitor and alerting", "Server configuration and a dashboard with alerts"],
        ["12", "DevSecOps, SRE basics, AI tools for DevOps", "A secured pipeline and an incident postmortem"],
        ["13", "Team capstone build", "Working production platform"],
        ["14", "Capstone demo, mock interviews, AZ-400 study plan", "Demo and certificate"],
      ],
    },
    week: [
      offlineWeek("Monday to Friday"),
      {
        mode: "Online batch",
        items: [
          {
            title: "Live classes, three evenings",
            body: `${DEVOPS_ONLINE_DAYS}, 7:00–9:30 pm. Each session is a short lesson followed by guided lab work.`,
          },
          labsBetweenSessions,
          sundayLab,
        ],
      },
    ],
    upsell: fdeUpsell("Full-Stack Developer"),
    comparison: [
      { area: "Tools", traditional: "A long list of tools, each taught alone", batch: "Every tool is added to the same app as it moves toward production" },
      { area: "Cloud", traditional: "Clicking through one cloud console", batch: "Azure-first and automated, with AWS essentials" },
      { area: "Projects", traditional: "Small demos that are thrown away", batch: "Weekly deliverables that build up to a team capstone" },
      { area: "Engineering practice", traditional: "Pipelines that only work on the happy path", batch: "Quality gates, scans, alerts and safe release strategies" },
      { area: "Interviews", traditional: "A resume template at the end", batch: "Weekly Interview Lab, demo day and a portfolio review" },
    ],
    tools: [
      "Linux & Bash",
      "Python",
      "Git & GitHub",
      "Microsoft Azure",
      "AWS",
      "Jenkins",
      "GitHub Actions",
      "Azure DevOps",
      "Docker",
      "Kubernetes & AKS",
      "Helm",
      "Argo CD",
      "Terraform",
      "Ansible",
      "Prometheus & Grafana",
      "SonarQube & Trivy",
      "AI assistants",
    ],
    steps: [
      { title: "Apply Online", body: "Fill in a short application. We'll call you to talk through your goals." },
      { title: "Learn Where You Are", body: "Beginners get a warm-up pack and a study buddy. Experienced learners get stretch tasks every week." },
      { title: "Learn and Apply", body: "A short lesson, then a guided lab, with a deliverable every Friday." },
      { title: "Build Your Capability", body: "Take ServiceHub from one server to an automated Kubernetes platform." },
      { title: "Take the Next Step", body: "Present your capstone, practise interviews, and move toward your first DevOps role, or continue into FDE." },
    ],
    faqs: [
      {
        q: "Can I attend offline or online?",
        a: "Yes, either. The offline batch is in Kochi, Monday to Friday, for 14 weeks. The online batch runs Tuesday, Thursday and Saturday evenings, 7:00–9:30 pm, for 18 weeks.",
      },
      batchFaq,
      {
        q: "Do I need coding or DevOps experience?",
        a: "No. You need basic computer skills and a laptop that can run a virtual machine. We teach Linux and scripting from the ground up.",
      },
      professionalFaq,
      upgradeFaq,
      {
        q: "Will I get a certificate?",
        a: "Yes. You receive a Summate certificate when you complete the weekly deliverables and the capstone. The course also prepares you for AZ-900 and helps you plan for AZ-400.",
      },
      costFaq,
      placementFaq,
    ],
  },

  "ai-augmented-forward-deployed-engineer": {
    seo: {
      title: "Forward Deployed Engineer Course (FDE) in Kochi & Online",
      description:
        "Join Summate's 24-week AI-Augmented Forward Deployed Engineer (FDE) course in Kochi or online. Learn full-stack, DevOps, applied AI and client delivery. Batch 1 starts on 10 January 2027.",
    },
    meta: [
      { label: "Duration", value: "24 weeks offline · 30 weeks online" },
      { label: "Mode", value: "Offline (Kochi) · Online" },
      { label: "Batch 1 starts", value: BATCH_START },
    ],
    lede: "FDE: Full-Stack + DevOps + AI, plus Business Analysis, in one program. Build, ship and run real software and AI for real businesses.",
    alt: "Or take Full-Stack Developer or DevOps Engineer on its own.",
    glance:
      "A Forward Deployed Engineer works where software meets the customer. In this program you build one real product from scratch, ship it to the cloud, add AI to it, and then deliver a new solution to a real partner business. No prior coding experience is needed, just commitment: full-time offline, or every evening online.",
    outcomes: [
      "Full-stack skills: JavaScript, TypeScript, React, Node.js, Python and PostgreSQL",
      "Cloud and DevOps skills: Linux, CI/CD, Docker, Kubernetes, Terraform and monitoring on Azure and AWS",
      "Applied AI skills: LLMs, RAG, document AI, agents, MCP, evals and guardrails",
      "Business skills: discovery interviews, solution design, estimation, client demos and handover",
      "A real client capstone, a GitHub portfolio that grows every week, and weekly interview practice",
    ],
    batches: {
      lede: "Learn offline in Kochi or online with live classes. Both follow the same syllabus, build the same project and earn the same certificate.",
      cards: [
        {
          tag: "Offline · Kochi",
          title: "24 weeks, full-time",
          highlight: true,
          points: [
            "Monday to Friday, full day, in person",
            "Daily communication practice",
            "Best for freshers and full-time learners",
          ],
        },
        {
          tag: "Online · Live classes",
          title: "30 weeks (about 7 months)",
          points: [
            `Weeks 1–18: Full-Stack (${FS_ONLINE_DAYS}) and DevOps (${DEVOPS_ONLINE_DAYS}) together, 7:00–9:30 pm`,
            "Weeks 19–30: AI engineering, business analysis and client capstone every evening, plus a Sunday lab",
            "Weekly online communication session",
            "Best for working professionals who can commit every evening",
          ],
        },
      ],
      note: "Online sessions are live, not recorded videos. Labs are done between sessions, with mentor support.",
    },
    flow: {
      title: "Take the whole program, or one part at a time",
      lede: "FDE combines the Full-Stack and DevOps courses with two FDE-only blocks: AI Engineering, and Business Analysis & Client Delivery. Full-Stack and DevOps can each be taken on their own.",
      blocks: [
        sharedFlowBlocks.fs,
        sharedFlowBlocks.devops,
        sharedFlowBlocks.ai,
        sharedFlowBlocks.ba,
        { ...sharedFlowBlocks.total, here: true },
      ],
      notes: [
        "Prefer to start smaller? Join Full-Stack or DevOps on its own and learn alongside FDE learners.",
        "Changed your mind? Full-Stack and DevOps learners can upgrade to FDE by week 10 and pay only the difference.",
      ],
    },
    phases: {
      title: "Twenty-four weeks, six phases",
      lede: "Every learner builds ServiceHub, a booking and service-request platform for a local business, and grows it every week.",
      items: [
        {
          name: "Foundations",
          weeks: "Weeks 1–3",
          summary: "The ground every engineer stands on.",
          points: [
            "Programming with JavaScript, HTML and CSS",
            "Linux, Bash and Python scripting",
            "How the web works, networking, Git and GitHub",
          ],
        },
        {
          name: "Build it and put it on the cloud",
          weeks: "Weeks 4–7",
          summary: "Build ServiceHub and run it on Azure and AWS.",
          points: [
            "React, TypeScript, Node.js and PostgreSQL",
            "Azure, AWS and CI/CD pipelines",
            "Docker and container registries",
          ],
        },
        {
          name: "Make it production-grade",
          weeks: "Weeks 8–12",
          summary: "Secure, test, scale and monitor what you built.",
          points: [
            "Authentication, caching, testing and system design",
            "Kubernetes, AKS, GitOps and Terraform",
            "Your first AI feature, monitoring and DevSecOps",
          ],
        },
        {
          name: "DevOps capstone & AI foundations",
          weeks: "Weeks 13–14",
          summary: "Ship a production platform and start working with LLMs.",
          points: [
            "DevOps capstone in teams",
            "Python, FastAPI and Pandas for real data",
            "LLM APIs and structured outputs",
          ],
        },
        {
          name: "Applied AI & business analysis",
          weeks: "Weeks 15–20",
          summary: "The work that makes an FDE an FDE.",
          points: [
            "RAG, document AI, agents, MCP, evals and guardrails",
            "Discovery interviews, process mapping, solution design and estimation",
            "Integrations, enterprise security and one industry specialisation",
          ],
        },
        {
          name: "Real client capstone",
          weeks: "Weeks 21–24",
          summary: "Deliver a solution to a real partner business.",
          points: [
            "Discover, scope, design and build in three sprints",
            "Defend your work in front of the client and an industry panel",
            "Mock interviews, handover and placement drive",
          ],
        },
      ],
    },
    syllabus: {
      headers: ["Week", "Build track", "Cloud & delivery track", "You'll deliver"],
      rows: [
        ["1", "Programming with JavaScript; HTML and CSS", "DevOps culture; Linux essentials", "Profile page; secured Linux server"],
        ["2", "JavaScript in depth: objects, DOM, async", "Bash scripting; Python essentials", "Interactive page; health-check script"],
        ["3", "HTTP, REST APIs, dev tools, debugging", "Networking, Nginx; Git and GitHub", "ServiceHub wireframes; site on Nginx"],
        ["4", "React: components, state, forms", "Azure core services and identity", "ServiceHub screens; app on Azure"],
        ["5", "React routing, data fetching; TypeScript", "AWS essentials; CI and Jenkins", "ServiceHub UI in TypeScript; app on AWS"],
        ["6", "Node.js and Express API in TypeScript", "GitHub Actions and Azure DevOps pipelines", "ServiceHub API; dev → QA → prod pipeline"],
        ["7", "PostgreSQL and SQL; an ORM", "Docker and container registries", "ServiceHub with a database, in containers"],
        ["8", "Authentication, security; Redis and background jobs", "Kubernetes core", "Secure login; ServiceHub on a cluster"],
        ["9", "Unit, integration and end-to-end testing", "AKS, Helm, GitOps with Argo CD", "Tests in CI; ServiceHub on AKS"],
        ["10", "Code reviews, team workflows, system design", "Terraform", "Design document; infrastructure as code"],
        ["11", "First AI feature; AI-assisted coding", "Ansible; Prometheus and Grafana", "AI request summaries; dashboards and alerts"],
        ["12", "Full-Stack demo day", "DevSecOps, SRE basics, AI for DevOps", "Portfolio demo; secured pipeline"],
        ["13", "Python, FastAPI, Pandas", "DevOps capstone build", "Data service; capstone platform"],
        ["14", "LLM APIs, structured outputs", "DevOps capstone demo", "LLM-powered API; capstone demo"],
        ["15", "Embeddings, vector databases, RAG; document AI", "The FDE role; discovery interviews", "Document assistant; discovery notes"],
        ["16", "Evaluating AI output; AI-900 practice", "Process mapping, solution design, estimation", "Eval report; proposal with estimate"],
        ["17", "AI agents and tool use", "Integrations: APIs, webhooks, OAuth, SSO", "Agent that manages ServiceHub requests"],
        ["18", "MCP servers, workflow automation", "CRM and ERP integration", "MCP server for a business system"],
        ["19", "Guardrails, cost control, AI security", "Enterprise security, DPDP Act, AI governance", "Production-ready AI feature"],
        ["20", "Industry specialisation", "Client demos, training, documentation, handover", "Demo to a mock client panel"],
        ["21", "Capstone sprint 1: discovery with a partner business", "Architecture review", "Scope and design"],
        ["22", "Capstone sprint 2: build", "Client check-in", "Working first version"],
        ["23", "Capstone sprint 3: harden and deploy", "Mock technical and HR interviews", "Production release"],
        ["24", "Capstone defense with the client and an industry panel", "Placement drive", "Defense and certificate"],
      ],
    },
    week: [
      offlineWeek("Monday to Friday, full day"),
      {
        mode: "Online batch",
        items: [
          {
            title: "Live classes, every evening",
            body: `Monday to Saturday, 7:00–9:30 pm. In weeks 1–18 you attend both timetables: Full-Stack on ${FS_ONLINE_DAYS}, and DevOps on ${DEVOPS_ONLINE_DAYS}.`,
          },
          labsBetweenSessions,
          {
            title: "Sunday lab and Interview Lab",
            body: "A Sunday lab every week, plus interview practice: technical problems one week, mock interviews and resume work the next.",
          },
        ],
      },
    ],
    role: {
      title: "What is a Forward Deployed Engineer?",
      body: "An FDE builds software and AI for a real client, deploys it, and works with that client directly. It combines a developer, a cloud engineer and a consultant in one role.",
      roles: [
        "Solutions engineer",
        "Implementation engineer",
        "Deployment engineer",
        "Integration engineer",
        "Associate FDE",
        "Junior AI developer",
        "Full-stack developer",
        "DevOps or cloud engineer",
      ],
      later: ["Forward Deployed Engineer", "AI engineer", "Solutions architect", "Technical consultant"],
      note: "Most companies hire Forward Deployed Engineers with some experience. FDE graduates start in the roles above, with a real client project that most freshers do not have.",
    },
    freshers: {
      title: "Just graduated? Here's where FDE takes you.",
      intro: "Most companies hire Forward Deployed Engineers with a few years of experience. So we prepare you for the roles freshers actually get hired into, and give you the experience that leads to FDE.",
      roles: "Roles you can apply for after the course: solutions engineer, implementation engineer, deployment engineer, integration engineer, associate FDE, junior AI developer, full-stack developer and DevOps engineer.",
      edge: "What sets you apart from other freshers: a real project delivered to a real business, with your own client discovery, demo and handover. Most fresher resumes only show college projects.",
      path: ["FDE course", "A junior solutions, deployment or developer role", "Forward Deployed Engineer within 1 to 3 years"],
    },
    comparison: [
      { area: "Scope", traditional: "Only coding, or only cloud", batch: "Full-stack, DevOps and applied AI in one program" },
      { area: "Projects", traditional: "Many small, disconnected demos", batch: "One app that grows every week, then a real client capstone" },
      { area: "AI", traditional: "A chatbot demo", batch: "RAG, agents, MCP and evals, tested and deployed to production" },
      { area: "Customers", traditional: "Never mentioned", batch: "Discovery, solution design, estimation and client demos" },
      { area: "Practice", traditional: "Watch, then try at home", batch: "About 65% lab time, with a deliverable every Friday" },
      { area: "Interviews", traditional: "A resume template at the end", batch: "Weekly Interview Lab and a capstone defense" },
    ],
    tools: [
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Redis",
      "Git & GitHub",
      "Linux",
      "Azure",
      "AWS",
      "GitHub Actions",
      "Docker",
      "Kubernetes",
      "Terraform",
      "Prometheus & Grafana",
      "LLM APIs",
      "RAG & vector databases",
      "MCP & agents",
      "AI assistants",
    ],
    steps: [
      { title: "Apply Online", body: "Fill in a short application. We'll call you to talk through your goals." },
      { title: "Learn Where You Are", body: "Beginners get a warm-up pack and a study buddy. Experienced learners can test out of the foundation weeks." },
      { title: "Learn and Apply", body: "A short lesson, then a guided lab, with a deliverable every Friday." },
      { title: "Build Your Capability", body: "Grow one app from code to cloud to AI, then deliver for a real business." },
      { title: "Take the Next Step", body: "Defend your capstone, practise interviews, and move into a solutions, deployment, developer or AI role, and on to FDE." },
    ],
    faqs: [
      {
        q: "What is a Forward Deployed Engineer?",
        a: "An engineer who works directly with a client, understands their problem, and builds, deploys and supports the software and AI that solves it.",
      },
      {
        q: "Can a fresher get an FDE job straight after the course?",
        a: "Usually not straight away. Most companies hire Forward Deployed Engineers with a few years of experience. After the course, freshers apply for solutions, implementation, deployment and integration engineer roles, associate FDE and junior AI developer roles, and full-stack and DevOps roles. The real client project sets you apart, and most people move into an FDE role within one to three years.",
      },
      {
        q: "Can I attend offline or online?",
        a: "Yes, either. The offline batch is full-time in Kochi for 24 weeks. The online batch runs every evening, 7:00–9:30 pm, plus a Sunday lab, for about 30 weeks.",
      },
      batchFaq,
      noExperienceFaq,
      {
        q: "I already work in tech. Will this be too basic?",
        a: "No. You can take a skip test for the foundation weeks, and every week has advanced stretch tasks.",
      },
      {
        q: "Can I take only part of the program?",
        a: "Yes. Full-Stack Developer (12 weeks) and DevOps Engineer (14 weeks) can each be taken on their own.",
      },
      {
        q: "Can working professionals join?",
        a: "Yes, through the online batch. It needs every evening from Monday to Saturday plus a Sunday lab, so plan for about 7 months of steady commitment.",
      },
      certificateFaq,
      costFaq,
      placementFaq,
    ],
  },
};
