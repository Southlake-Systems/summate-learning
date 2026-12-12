/**
 * Single source of truth for all site copy + config.
 * Reconciled with Summate Learning Website Content - Draft.
 */

/**
 * Where every "Apply for Batch 1" action sends people: straight to the Google
 * Form, with no on-site step in between. /apply redirects here too.
 */
export const APPLY_FORM_URL = "https://forms.gle/4eKQr8fet8eVJkUz9";
export const APPLY_URL = APPLY_FORM_URL;

/** Membership form behind every "Join the Summate Circle" action. */
export const CIRCLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSe0FL62WtcfatImROrNSoiS_vjEpKin4bAKDIF4bxNle3yjIA/viewform?usp=header";

export const site = {
  name: "Summate Learning",
  tagline: "Flagship Program: AI-Augmented Forward Deployed Engineer Online & Offline · Batch 1 starts 10 January 2027",
  legalName: "Summate Learning LLP",
  email: "hello@summatelearning.com",
  /** Job applications go to their own inbox so they never sit in the general queue. */
  careersEmail: "careers@summatelearning.com",
  phone: "+91 92928 38222",
  location: "Kochi, Kerala, India",
  address: [
    "Summate Learning LLP",
    "43/1574, Suite No. 053, Calm Workspaces,",
    "Kochappilly Road, Near NH Bypass Flyover,",
    "Palarivattom, Ernakulam, Kerala - 682025",
  ],
  regions: ["Kerala", "Tamil Nadu", "Karnataka", "Telangana", "Andhra Pradesh"],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/summatelearning.official" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/summate-learning/" },
    { label: "Threads", href: "https://www.threads.com/@summatelearning.official" },
    { label: "Facebook", href: "https://www.facebook.com/share/1DRzqzX83K/" },
    { label: "YouTube", href: "https://youtube.com/@summatelearning" },
    { label: "X", href: "https://x.com/SummateLearning" },
  ],
};

/**
 * WhatsApp is the primary contact channel until a lead form exists.
 * The number is derived from `site.phone` so there is one place to change it.
 */
export const WHATSAPP_NUMBER = site.phone.replace(/\D/g, "");

/** Deep link to WhatsApp, optionally with a prefilled message. */
export function whatsappUrl(
  message = "Hi Summate Learning, I have a question about the FDE program."
) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp link that asks for fee details, so every fee enquiry opens with context. */
export function feeDetailsUrl(course = "the FDE program") {
  return whatsappUrl(`Hi Summate, please share the fee details for ${course}, including the early-bird offer and instalments.`);
}

/* ------------------------------------------------------------------ *
 * NAVIGATION (Section 1)
 * ------------------------------------------------------------------ */
export type NavLink = { label: string; href: string; description?: string };
export type NavItem = NavLink & { children?: NavLink[] };

export const nav: {
  links: NavItem[];
  primaryCta: NavLink;
  secondaryCta: NavLink;
} = {
  links: [
    { label: "Courses", href: "/courses" },
    { label: "Blog", href: "/blogs" },
    { label: "Summate Circle", href: "/circle" },
    {
      label: "About",
      href: "/about",
      children: [
        { label: "About Summate", href: "/about", description: "Why we exist and who we're for" },
        { label: "Leadership", href: "/leadership", description: "Our Managing Director and directors" },
        { label: "Faculty & Mentors", href: "/faculty", description: "The people who teach and guide" },
      ],
    },
    { label: "Careers", href: "/careers" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  primaryCta: { label: "Apply for Batch 1", href: APPLY_URL },
  secondaryCta: { label: "Meet the team", href: "/leadership" },
};

/* ------------------------------------------------------------------ *
 * BANNERS (Section 2)
 * ------------------------------------------------------------------ */
export const banners = {
  announcement: {
    enabled: true,
    text: "Flagship Program: AI-Augmented Forward Deployed Engineer Online & Offline · Batch 1 starts 10 January 2027",
    cta: "Apply now",
    href: APPLY_URL,
  },
  promo: {
    enabled: true,
    kicker: "Founding Batch",
    title: "Batch 1 is kept small on purpose.",
    body: "A close-knit first cohort means more attention, more feedback, and a stronger group to learn alongside. 30 seats per batch.",
    cta: "Apply for Batch 1",
    href: APPLY_URL,
  },
  placement: {
    enabled: true,
    kicker: "Placements",
    title: "Maximum placement support, in partnership with ellow Launchpad.",
    body: "Interview Lab, resume and LinkedIn reviews, mock interviews, job matching, recruiter connections and a dedicated career manager, included in every course.",
    cta: "Talk to us about hiring",
    href: "/contact?topic=partnership",
    placeholder: true,
  },
  mentorRecruit: {
    enabled: true,
    kicker: "Teach with Summate",
    title: "Mentor the first cohort of Summate learners.",
    body: "We are building a teaching and mentoring team of working professionals. If you would like to review projects, run sessions or mock interviews, we would like to hear from you.",
    cta: "Express interest",
    href: "/contact?topic=teach",
  },
};

/* ------------------------------------------------------------------ *
 * HERO (Section 3)
 * ------------------------------------------------------------------ */
export const hero = {
  eyebrow: "Flagship · Forward Deployed Engineer · Online & Offline · Starts 10 Jan 2027",
  headline: "You are more than what you already know",
  body: [
    "You've finished a degree, picked up a few skills, watched a few tutorials and still find yourself wondering, “Am I actually ready?”",
    "Learning has this interesting way of taking off when you throw the right combination of things at it. A lesson turns into a skill, a skill turns into confidence, confidence turns into an opportunity, and a single opportunity is sometimes all it takes to veer off on an entirely different path.",
    "Summate Learning is for that next thing.",
    "We are kicking off with our flagship AI-Augmented Forward Deployed Engineer program: a 24-week, live online and in-person programme built around immersive, application-driven learning and the judicious use of AI. Our Full-Stack Developer and DevOps Engineer courses are also available on their own.",
  ],
  primaryCta: { label: "Apply for Batch 1", href: APPLY_URL },
  secondaryCta: { label: "Meet the team", href: "/leadership" },
  capabilities: [
    "Full-stack, DevOps, applied AI and client delivery",
    "One substantial project, built and shipped across 24 weeks",
    "Real engineering workflows — Git, testing, deployment",
    "AI used as a tool, without handing over the thinking",
    "Mock interviews and interview readiness",
  ],
  meta: { value: "24 weeks", label: "Flagship · Online & Offline · Starts 10 January 2027" },
};

/* ------------------------------------------------------------------ *
 * PARTNERS & STATS
 * ------------------------------------------------------------------ */
export const partners = {
  label: "Building hiring partnerships for Batch 1 graduates",
  placeholder: true,
  logos: ["Partner One", "Partner Two", "Partner Three", "Partner Four", "Partner Five", "Partner Six"],
};

export const stats = {
  placeholder: true,
  items: [
    { value: 12, suffix: "", label: "Weeks, online & offline" },
    { value: 1, suffix: "", label: "Founding cohort" },
    { value: 100, suffix: "%", label: "Live sessions, not recordings" },
    { value: 1, suffix: "", label: "Substantial capstone project" },
  ],
};

/* ------------------------------------------------------------------ *
 * WHY SUMMATE? (Section 4)
 * ------------------------------------------------------------------ */
export const whyIntro = {
  eyebrow: "Why Summate",
  title: "Because learning shouldn't stop where the syllabus ends.",
  lede: "There are courses, certificates, tutorials, bootcamps, crash courses and promises of “job-ready” skills everywhere. But knowing something is not the same as knowing what to do with it. Summate is built around that gap.",
  gaps: [
    "A learner can finish a course without knowing how to solve a problem they haven't seen before.",
    "Collect certificates without knowing how to demonstrate the skill behind them.",
    "Learn ten tools without understanding which one to reach for.",
    "And sometimes, spend months preparing for a career without ever being asked to think like someone already in it.",
  ],
};

export const features = [
  {
    number: "01",
    icon: "Layers",
    title: "Beyond the Syllabus",
    subtitle: "Learning is not a checklist of things you have completed.",
    body: "Summate Learning goes beyond “here's the concept, here's the assignment, next chapter.” We focus on understanding, applying, questioning, making mistakes and figuring things out because that's how knowledge becomes a skill.",
  },
  {
    number: "02",
    icon: "Target",
    title: "Skills Need Somewhere to Go",
    subtitle: "A skill becomes valuable when you can use it.",
    body: "What you learn should have somewhere to land; maybe a project, a problem, a conversation, an interview, a workplace or the next thing you are choosing to pursue. Summate connects learning with application, so you're always building something with it.",
  },
  {
    number: "03",
    icon: "Cpu",
    title: "The way we work is changing. Learning has to change with it.",
    subtitle: "Technology, AI and workplaces are moving faster than traditional curricula can keep up.",
    body: "We want learners to understand the tool, but also help them think around it, work with it and adapt when the tool changes.",
  },
];

/* ------------------------------------------------------------------ *
 * WHO SUMMATE IS FOR (Section 5)
 * ------------------------------------------------------------------ */
export const whoIsFor = {
  eyebrow: "Who Summate Is For",
  title: "There's No Single Starting Point for Learning.",
  subtext: "You might be starting out, starting over or just ready for something more... And Summate Learning is for people at different points in their journey. The need to learn, adapt and grow doesn't disappear once you get a degree or a job.",
};

export const personas = [
  {
    icon: "Footprints",
    title: "Starting Out",
    subtitle: "You have the qualification, and now you need direction.",
    body: "For graduates and early-career learners figuring out what comes after the classroom. Build practical skills, discover what you're capable of, and start turning what you've studied into something you can actually use.",
    cta: { label: "Apply for Batch 1", href: APPLY_URL },
  },
  {
    icon: "TrendingUp",
    title: "Moving Forward",
    subtitle: "Your career has started, but your learning doesn't have to stop.",
    body: "For working professionals who want to stay relevant, add new capabilities, move into a different role or even for the ones who refuse to be left behind as their industry changes.",
    cta: { label: "Apply for Batch 1", href: APPLY_URL },
  },
  {
    icon: "Signpost",
    title: "Changing Course",
    subtitle: "Sometimes the next step is taking a different path.",
    body: "For anyone considering a new career, returning to learning after a break, or exploring a field they never had the opportunity to pursue before.",
    cta: { label: "Apply for Batch 1", href: APPLY_URL },
  },
];

export const ecosystemVision = {
  title: "And eventually, more.",
  body: "Summate is being built to grow into a wider learning ecosystem with programmes that meet people wherever their next opportunity takes them. You might be exploring a new field, picking up a skill you've always wanted to learn, or finally doing something you've been putting off. If there's something worth knowing, there's a reason to learn it.",
};

/* ------------------------------------------------------------------ *
 * OUR STORY - FOUNDERS' NOTE (Section 6)
 * ------------------------------------------------------------------ */
export const founders = {
  eyebrow: "Our Story",
  title: "Why We Started Summate",
  quote: "A simple note from the founders to be added here.",
  placeholder: true,
  closing: "Batch 01 is where that journey begins and we're looking forward to building it with our first learners.",
  signoff: "The Founders, Summate Learning",
};

/* ------------------------------------------------------------------ *
 * FOUNDING PROGRAM (Section 7)
 * ------------------------------------------------------------------ */
export const program = {
  eyebrow: "Flagship Program",
  badges: ["Full-Stack", "DevOps", "Applied AI", "Online & Offline"],
  title: "AI-Augmented Forward Deployed Engineer",
  subtitle: "A 24-week live online and in-person flagship program designed to turn learning into practical, demonstrable ability.",
  description:
    "Learn full-stack development, cloud and DevOps, applied AI and client delivery by building one real product and taking it all the way to a real partner business. Full-Stack Developer and DevOps Engineer are also available as stand-alone courses. The goal is not simply to finish a program. It is to leave with work you understand, skills you can explain and experience you can take into your next opportunity.",
  meta: [
    { label: "Duration", value: "24 Weeks" },
    { label: "Format", value: "Online & Offline" },
    { label: "Batch 1 starts", value: "10 January 2027" },
  ],
  comingSoon: [
    "Data & Analytics pathway",
    "Product & Design pathway",
  ],
};

/* ------------------------------------------------------------------ *
 * PROGRAM COMPARISON (Section 7 Table)
 * ------------------------------------------------------------------ */
export const comparison: {
  area: string;
  traditional: string;
  real: string;
  batch: string;
}[] = [
  {
    area: "Coding",
    traditional: "Follow-along tutorials",
    real: "Debugging, problem-solving and independent thinking",
    batch: "Practise problems before relying on AI",
  },
  {
    area: "AI Tools",
    traditional: "Prompting as a standalone topic",
    real: "Knowing when AI is useful and when it is wrong",
    batch: "AI integrated throughout the program, after foundational understanding",
  },
  {
    area: "Projects",
    traditional: "Small, disconnected exercises",
    real: "A project you can explain, defend and improve",
    batch: "One substantial project built across the 12 weeks",
  },
  {
    area: "Engineering Practice",
    traditional: "Just enough to complete an assignment",
    real: "Version control, testing, deployment and development workflow",
    batch: "Git history, testing and a working deployment pipeline",
  },
  {
    area: "Practice",
    traditional: "Finish the task and move on",
    real: "Debug, test, iterate and ship",
    batch: "Dedicated practice in debugging, testing and shipping",
  },
  {
    area: "Interview Readiness",
    traditional: "Certificate-focused completion",
    real: "Communicating your decisions and demonstrating your thinking",
    batch: "Mock interviews covering DSA, system design and AI usage",
  },
];

/* ------------------------------------------------------------------ *
 * CURRICULUM PHASES
 * ------------------------------------------------------------------ */
export const curriculum = {
  placeholder: true,
  phases: [
    {
      name: "Phase 1 · Foundations",
      weeks: "Weeks 1–3",
      summary: "Problem-solving and the building blocks, practised before relying on AI.",
      points: [
        "Programming fundamentals and debugging",
        "Working with the web: HTTP, the browser, the request lifecycle",
        "Practice problems and independent thinking",
      ],
    },
    {
      name: "Phase 2 · Full-stack build",
      weeks: "Weeks 4–7",
      summary: "Start the one substantial project you will carry through the program.",
      points: [
        "Front-end: components, state, forms",
        "Back-end: APIs, data modelling, a database",
        "Auth, validation and error handling",
      ],
    },
    {
      name: "Phase 3 · Engineering practice",
      weeks: "Weeks 8–10",
      summary: "The workflow around the code — version control, testing, deployment.",
      points: [
        "Git history you can explain",
        "Testing: unit and integration",
        "A working deployment pipeline",
      ],
    },
    {
      name: "Phase 4 · AI & interview readiness",
      weeks: "Weeks 11–12",
      summary: "Use AI well, and be ready to talk about your work.",
      points: [
        "Knowing when AI is useful — and when it is wrong",
        "Mock interviews: DSA, system design and AI usage",
        "Portfolio, resume and communicating your decisions",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ *
 * TOOLS
 * ------------------------------------------------------------------ */
export const tools = {
  placeholder: true,
  note: "Indicative stack — the final toolset is confirmed before each batch.",
  items: [
    { icon: "Braces", label: "JavaScript" },
    { icon: "Atom", label: "React" },
    { icon: "Server", label: "Node.js" },
    { icon: "Database", label: "PostgreSQL" },
    { icon: "GitBranch", label: "Git & GitHub" },
    { icon: "Network", label: "REST APIs" },
    { icon: "FlaskConical", label: "Testing" },
    { icon: "Rocket", label: "CI/CD & deploy" },
    { icon: "Sparkles", label: "AI assistants" },
  ],
};

/* ------------------------------------------------------------------ *
 * HOW IT WORKS (Section 8)
 * ------------------------------------------------------------------ */
export const steps = [
  {
    step: "01",
    icon: "FileText",
    title: "Apply Online",
    body: "Tell us about yourself, your background, and apply.",
  },
  {
    step: "02",
    icon: "Video",
    title: "Learn Where You Are",
    body: "Join live online sessions or learn in person. Keep learning alongside your existing routine.",
  },
  {
    step: "03",
    icon: "Repeat2",
    title: "Learn and Apply",
    body: "Concepts are followed by practice, application and problem-solving so that learning does not stay theoretical.",
  },
  {
    step: "04",
    icon: "Hammer",
    title: "Build Your Capability",
    body: "Work towards a substantial project, strengthen your resume, practise interviews and develop the confidence to talk about your skills.",
  },
  {
    step: "05",
    icon: "ArrowUpRight",
    title: "Take the Next Step",
    body: "Leave with practical work, stronger skills and clearer direction for what comes next.",
  },
];

/* ------------------------------------------------------------------ *
 * COMMUNITY STRIP
 * ------------------------------------------------------------------ */
export const community = {
  eyebrow: "A Hands-On Learning Community",
  title: "You are not doing this alone.",
  items: [
    { icon: "Radio", title: "Live cohort sessions", body: "Learn in the room with your batch, in real time." },
    { icon: "MessagesSquare", title: "Mentor-led reviews", body: "Regular reviews of your project and your thinking." },
    { icon: "FolderGit2", title: "Project studio", body: "Dedicated time to build, debug and ship your project." },
    { icon: "Users", title: "A close first batch", body: "A small group beginning the same journey together." },
  ],
};

/* ------------------------------------------------------------------ *
 * MENTORS
 * ------------------------------------------------------------------ */
export const mentors = {
  placeholder: true,
  note: "Mentor profiles, credentials and areas of expertise will be published once finalised.",
  people: [
    { name: "To be announced", role: "Full-stack engineering", initials: "SL" },
    { name: "To be announced", role: "Engineering practice & testing", initials: "SL" },
    { name: "To be announced", role: "AI-assisted development", initials: "SL" },
    { name: "To be announced", role: "Interview preparation", initials: "SL" },
  ],
};

/* ------------------------------------------------------------------ *
 * TESTIMONIALS
 * ------------------------------------------------------------------ */
export const testimonials = {
  placeholder: true,
  emptyState: {
    title: "Batch 1 hasn't started yet.",
    body: "There are no learner stories to show — because the first ones are still being written. Apply, and be one of the first voices of Summate Learning.",
  },
  items: [
    { quote: "Real learner stories will appear here after Batch 1.", name: "Batch 1 learner", detail: "AI-Augmented Forward Deployed Engineer" },
  ],
};

/* ------------------------------------------------------------------ *
 * WHY JOIN BATCH 1? (Section 9)
 * ------------------------------------------------------------------ */
export const batchBenefits = {
  eyebrow: "Founding Cohort",
  title: "BE A PART OF THE BEGINNING.",
  subtitle: "Batch 1 is the first chapter of Summate Learning and that comes with a few meaningful advantages.",
  items: [
    "Early access to a new learning community being built from the ground up.",
    "Direct opportunities to share feedback and help shape the learner experience.",
    "A close-knit first batch with space to learn alongside people who are beginning the same journey.",
    "Founding-batch recognition as part of Summate Learning's first cohort.",
    "Access to the program's live learning, project work, interview preparation and placement support.",
  ],
  note: "Any additional founding-batch benefits, pricing advantages, alumni/community benefits or seat limits can be added here.",
};

/* ------------------------------------------------------------------ *
 * INSIGHTS
 * ------------------------------------------------------------------ */
export const insights = {
  placeholder: true,
  items: [
    { title: "Using AI without handing over the thinking", tag: "Applied AI", date: "Coming soon" },
    { title: "What “job-ready” actually means", tag: "Careers", date: "Coming soon" },
    { title: "Reading code review like a teammate", tag: "Engineering", date: "Coming soon" },
  ],
};

/* ------------------------------------------------------------------ *
 * FAQS (Section 10)
 * ------------------------------------------------------------------ */
export const faqs = [
  {
    q: "Is Summate just a coding institute?",
    a: "No. Summate Learning is being built as a broader educational institution. We are starting with three technology programs: the AI-Augmented Forward Deployed Engineer program (our flagship), the AI-Augmented Full-Stack Developer Course and the AI-Augmented DevOps Engineer Course, with more learning pathways planned as the institution grows.",
  },
  {
    q: "Is the course online or offline?",
    a: "Both. Batch 1 is available live online and in person, making the program accessible to learners across Kerala, Tamil Nadu, Karnataka, Telangana and Andhra Pradesh, as well as those who prefer to attend in Kochi.",
  },
  {
    q: "Do I need prior coding experience?",
    a: "No. Every course starts from the basics, and we send a warm-up pack before classes begin.",
  },
  {
    q: "Can working professionals join?",
    a: "Yes, through the online batch, which runs live in the evenings. The offline batch is Monday to Friday, in person, so it suits freshers and full-time learners.",
  },
  {
    q: "Who teaches the classes?",
    a: "Classes are led by the Summate Learning teaching and mentoring team. Mentor profiles, credentials and areas of expertise will be published once finalised.",
  },
  {
    q: "Will I receive a certificate?",
    a: "Yes. Learners who successfully complete the program will receive a Summate Learning certificate. The final certification wording and issuing details should be confirmed before publication.",
  },
  {
    q: "Will there be placement support?",
    a: "Yes, maximum placement support, in partnership with ellow Launchpad: the weekly Interview Lab, resume and LinkedIn reviews, mock interviews with HR professionals, job recommendations, recruiter connections, a dedicated career manager and a placement drive. It is included in every course.",
  },
];

/* ------------------------------------------------------------------ *
 * FINAL CTA (Section 11)
 * ------------------------------------------------------------------ */
export const finalCta = {
  title: "Your Next Chapter Can Start Here.",
  body: "If you're ready to turn what you've learned into something you can use, build and take forward, Batch 1 is where Summate Learning begins.",
  cta: { label: "Apply for Batch 1", href: APPLY_URL },
};

/* ------------------------------------------------------------------ *
 * FOOTER
 * ------------------------------------------------------------------ */
export const footer = {
  brand: "Summate Learning",
  foundingNote: "Flagship Program: AI-Augmented Forward Deployed Engineer · Online & Offline · Batch 1 starts 10 January 2027",
  copyright: "© 2026 Summate Learning. All rights reserved.",
  columns: [
    {
      title: "Courses",
      links: [
        { label: "All courses", href: "/courses" },
        { label: "Forward Deployed Engineer (Flagship)", href: "/courses/ai-augmented-forward-deployed-engineer" },
        { label: "AI-Augmented Full-Stack Developer", href: "/courses/ai-augmented-full-stack-developer" },
        { label: "AI-Augmented DevOps Engineer", href: "/courses/devops-engineering" },
        { label: "Apply for Batch 1", href: APPLY_URL },
      ],
    },
    {
      title: "About",
      links: [
        { label: "About Summate", href: "/about" },
        { label: "Leadership", href: "/leadership" },
        { label: "Managing Director", href: "/founder" },
        { label: "Faculty & Mentors", href: "/faculty" },
        { label: "Careers", href: "/careers" },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "Summate Circle", href: "/circle" },
        { label: "Blog", href: "/blogs" },
        { label: "FAQ", href: "/faq" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
    },
  ],
};