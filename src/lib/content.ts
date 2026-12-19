import type { SiteContent, SiteState, Project } from "./types";

/* ---------------------------------------------------------------------------
   DEFAULT CONTENT
   Every word here is carried over verbatim from josephayomide.base44.app.
   Only layout, hierarchy and imagery change.
--------------------------------------------------------------------------- */

const projects: Project[] = [
  {
    id: "p1",
    slug: "ticketing-sla-escalation",
    title: "Ticketing & SLA Escalation System",
    category: "AI Automation",
    problem:
      "Complaints arrived through a form and sat in an inbox until someone spotted them. Triage was manual, so urgent issues looked the same as minor ones. Customers who didn't hear back submitted again, creating duplicates. Work was assigned by guesswork, so some agents were overloaded while others were idle. No one was watching deadlines, so overdue tickets stayed hidden until the customer complained again.",
    result: "24 hrs resolution window tracked on every ticket",
    tools: ["n8n", "Airtable", "Groq", "LangChain", "Gmail"],
    toolsFull: ["n8n", "Airtable", "Groq", "LangChain", "Gmail", "Slack"],
    image: "",
    overview:
      "Customer complaints used to land in an inbox and wait for someone to notice them. Now every complaint becomes a tracked ticket the moment it's submitted. The customer gets an instant confirmation with a ticket ID and a deadline. AI reads the complaint, sets its priority and department, and catches repeat submissions before they clog the queue. The ticket goes to the least busy agent, and the team is alerted in Slack. If a ticket sits unresolved past its deadline, it escalates automatically, and repeated breaches go straight to senior management. Complaints get answered faster, workloads stay balanced, and nothing falls through the cracks.",
    solution:
      "A ticketing system that runs from the moment a complaint is submitted. AI checks for an existing open ticket from the same customer, then sets the priority, department, escalation risk and a one-line summary for new ones. Each ticket is logged in Airtable, the customer gets a confirmation with a ticket ID and deadline, and the complaint is assigned to the least busy agent, who is emailed and announced in Slack. Duplicates get a polite notice pointing to their existing ticket. Unresolved tickets are escalated to the support team, and repeated breaches alert senior management.",
    impact: [
      "Every complaint becomes a tracked ticket automatically",
      "Customers confirmed instantly with a ticket ID and deadline",
      "AI sets priority and department before a human reads it",
      "Duplicate submissions caught and answered, never queued twice",
      "Work spread evenly by assigning to the least busy agent",
      "Overdue tickets escalated automatically, with senior alerts for repeat breaches",
    ],
    featured: true,
  },
  {
    id: "p2",
    slug: "cold-email-outreach-lead-management",
    title: "AI-Powered Cold Email Outreach & Lead Management System",
    category: "AI Automation",
    problem:
      "Managing cold email campaigns manually involves writing personalized messages, tracking outreach progress, monitoring email delivery, processing replies, and maintaining accurate lead records. Without automation, these tasks become repetitive, making it harder to manage outreach consistently and prevent further contact with people who have opted out.",
    result: "100 maximum leads processed per run",
    tools: ["n8n", "AI", "Google Sheets", "Gmail", "JavaScript"],
    toolsFull: [
      "n8n",
      "AI",
      "Google Sheets",
      "Gmail",
      "JavaScript",
      "HTML",
      "Email Automation",
      "Lead Management",
    ],
    image: "",
    overview:
      "An AI-powered cold email outreach system built with n8n for Arette to automate personalized email generation, lead outreach, and email engagement tracking. The workflow uses AI to write personalized emails, sends them through Gmail, manages lead records in Google Sheets, and monitors incoming messages to identify replies, bounced emails, and opt-out requests.",
    solution:
      "AI, Gmail, and Google Sheets. The system retrieves leads from a spreadsheet, filters out leads that have already been processed, limits each run to 100 leads, and generates personalized cold emails using AI based on approved company information and predefined writing instructions. Emails are formatted into branded HTML templates and sent through Gmail, while outreach statuses, email content, timestamps, and thread IDs are recorded in Google Sheets. A separate monitoring workflow checks incoming emails, identifies delivery failures and bounced addresses, tracks replies, and flags opt-out requests to update the corresponding lead records and prevent inappropriate follow-up.",
    impact: [
      "Automated personalized cold email generation using AI.",
      "Automated lead processing and email delivery through Gmail.",
      "Centralized lead records and outreach history in Google Sheets.",
      "Tracked sent emails, delivery failures, replies, and opt-out requests.",
      "Updated bounced email addresses to maintain accurate delivery records.",
      "Automatically identified reply threads and updated lead engagement statuses.",
      "Applied batch limits to control the number of leads processed per run.",
      "Used consistent branded HTML email templates for outreach.",
      "Enforced predefined messaging rules to reduce unsupported claims and maintain consistent brand communication.",
      "Reduced manual work involved in managing cold outreach campaigns.",
    ],
    featured: true,
  },
  {
    id: "p3",
    slug: "applicant-screening-interview-scheduling",
    title: "Automated Applicant Screening & Interview Scheduling",
    category: "Workflow",
    problem:
      "The company's hiring ran on manual admin. Every Google Form submission had to be read, sorted by experience, and answered by hand. Applicants often waited days with no reply, and strong candidates risked going cold while HR worked through the inbox.",
    result: "100% of applicants acknowledged instantly",
    tools: ["n8n", "Google Forms", "Google Sheets", "Gmail", "Calendly"],
    toolsFull: ["n8n", "Google Forms", "Google Sheets", "Gmail", "Calendly"],
    image: "",
    overview:
      "Hiring shouldn't mean drowning in a Google Form inbox. I built a system for a Lagos logistics company that turns every new application into a decision without HR lifting a finger. Applicants get an instant, professional confirmation, so nobody is left wondering. HR gets a clean brief on each candidate, flagged by status. Strong candidates receive an interview booking link automatically, and the rest get a respectful response instead of silence. Nothing slips through, and anything unclear is routed to a human instead of being rejected by mistake.",
    solution:
      "An automated screening workflow that triggers the moment someone applies. It sorts each applicant by experience, logs the verdict in the Applicants sheet, and sends a branded confirmation. HR gets a clear brief with a status badge. After a short hold, shortlisted candidates automatically receive an interview booking link, and everyone else gets a respectful keep-on-file email. Anything unexpected is flagged for manual review instead of being rejected.",
    impact: [
      "Every applicant acknowledged within minutes",
      "Strong candidates invited to interview automatically",
      "HR reviews a clean brief instead of raw form data",
      "No application lost or left unanswered",
      "Unclear cases routed to a human, never silently rejected",
      "Zero manual emails from application to invite",
    ],
    featured: true,
  },
  {
    id: "p4",
    slug: "blog-research-writing-seo",
    title: "AI-Powered Daily Blog Research, Writing & SEO Automation",
    category: "AI Automation",
    problem:
      "Creating high-quality blog content consistently requires researching current developments, verifying information, writing articles, editing drafts, optimizing for search engines, preparing metadata, and managing content approvals. Handling every stage manually can slow down production, create repetitive work, and make it difficult to maintain a consistent publishing workflow.",
    result: "1,100–1,500 Target Blog Article Word Count",
    tools: ["n8n", "AI Language Models", "Qwen", "DeepSeek", "Google News RSS"],
    toolsFull: [
      "n8n",
      "AI Language Models",
      "Qwen",
      "DeepSeek",
      "Google News RSS",
      "Web Search",
      "Google Sheets",
      "Telegram",
      "JavaScript",
      "Markdown",
      "SEO Automation",
      "openAI",
    ],
    image: "",
    overview:
      "An AI-powered content production system built with n8n that automates topic discovery, research, blog writing, editing, SEO optimization, and content approval. It researches current AI and automation developments, generates long-form blog articles, creates SEO metadata, prepares an editorial hero-image prompt, and delivers drafts through Telegram for human review. Google Sheets serves as the content queue and publishing log.",
    solution:
      "Built an end-to-end content automation pipeline using n8n, AI language models, Google Sheets, RSS feeds, and Telegram. The workflow runs on a daily schedule and can use manually queued topics or discover trending AI and automation headlines from Google News RSS. It filters previously covered sources, researches selected topics using web search, generates a detailed research brief, writes a 1,100–1,500-word Markdown article, improves its clarity and readability, and optimizes it for SEO. It then generates a title, URL slug, meta description, tags, excerpt, and an editorial hero-image prompt. The system packages the article as a Markdown file, sends the draft and associated image through Telegram, and requests human approval before recording the approved content in Google Sheets.",
    impact: [
      "Automated daily discovery of AI and automation topics.",
      "Supported manual topic selection through a Google Sheets content queue.",
      "Researched current developments using web search and source-backed research briefs.",
      "Generated long-form blog articles with a consistent structure and practical takeaways.",
      "Automated article editing for clarity, readability, and flow.",
      "Optimized articles for SEO while preserving source URLs and factual accuracy.",
      "Generated SEO titles, URL slugs, meta descriptions, tags, and excerpts.",
      "Prepared editorial hero-image prompts for blog articles.",
      "Delivered Markdown article drafts and content previews through Telegram.",
      "Implemented a human approval step before finalizing content.",
      "Logged approved and rejected articles in Google Sheets.",
      "Filtered previously covered source URLs to help reduce duplicate topics.",
      "Supported a repeatable content production process with centralized tracking.",
    ],
    featured: false,
  },
  {
    id: "p5",
    slug: "ats-resume-screening",
    title: "AI-Powered ATS Resume Screening & Recruitment Automation",
    category: "AI Automation",
    problem:
      "Manual recruitment processes require recruiters to review resumes individually, compare qualifications against job descriptions, organize candidate information, and communicate with applicants. This creates repetitive administrative work, slows down candidate evaluation, and makes it harder to maintain consistent, organized recruitment records.",
    result: "80+ Candidate Match Score for Recruiter Alerts (75%)",
    tools: ["n8n", "Claude AI", "Google Drive", "Google Sheets", "Gmail"],
    toolsFull: [
      "n8n",
      "Claude AI",
      "Google Drive",
      "Google Sheets",
      "Gmail",
      "AI Resume Screening",
      "Workflow Automation",
    ],
    image: "",
    overview:
      "An AI-powered Applicant Tracking System (ATS) built with n8n to automate resume screening, candidate evaluation, application tracking, and recruiter notifications. The workflow processes applications, extracts resume content, evaluates candidates against job requirements using Claude AI, and records structured screening results in Google Sheets.",
    solution:
      "Built an end-to-end recruitment automation workflow using n8n, Claude AI, Google Drive, Google Sheets, and Gmail. Candidates submit applications through a form, upload their resumes as PDFs or paste their resume text, and receive an automated confirmation email. The system extracts resume content, retrieves the relevant job description, evaluates candidates against role requirements, generates structured screening reports with match scores, strengths, gaps, red flags, and interview questions, and stores the results in a candidate tracker. Recruiters receive email alerts for candidates scoring 80 or above, while every hiring decision remains with a human recruiter.",
    impact: [
      "Automated resume processing and candidate evaluation against job requirements.",
      "Standardized candidate scoring with evidence-based assessments and clear screening recommendations.",
      "Centralized candidate records and screening results in Google Sheets.",
      "Automated application confirmation emails and high-match recruiter notifications.",
      "Preserved uploaded resumes in Google Drive for recruiter access.",
      "Supported both PDF resume uploads and pasted resume text.",
      "Incorporated AI screening transparency, candidate consent, and privacy information into the application process.",
      "Kept final hiring decisions under human control.",
    ],
    featured: false,
  },
];

export const defaultContent: SiteContent = {
  version: 2,
  identity: {
    name: "Ayomide Joseph",
    firstName: "Ayomide",
    role: "AI Automation Specialist",
    role2: "Workflow Strategist",
    email: "Josephayomide013@gmail.com",
    monogram: "AJ",
    location: "Lagos, Nigeria",
    availability: "Available for new projects",
    heroImage: "/portraits/about.webp",
    aboutImage: "/portraits/about-transparent.webp",
    heroShape: "squircle",
  },
  hero: {
    /* This pill is the ONE place the availability line belongs in the hero.
       `identity.availability` also renders under the portrait and in the
       footer; when both held the identical sentence the page said it three
       times. The kicker now reads as a status verb instead of repeating it. */
    kicker: "Available for work",
    titleLead: "",
    titleName: "Ayomide Joseph",
    titleTail: "",
    subhead:
      "I build AI agents, CRM systems, and automated workflows that cut repetitive tasks and give your team time back.",
    quoteLabel: "",
    quote:
      "I build AI workflows, agents, CRM systems, lead qualification, customer support and payment verification. The goal is the same each time: save your team time and keep operations running smoothly.",
    currently: "Building AI systems & CRM automations for growth",
    ctaPrimary: "View projects",
    ctaSecondary: "Let's talk",
  },
  about: {
    eyebrow: "About",
    heading: "I build systems that help businesses work smarter.",
    intro: [
      "I'm an AI automation specialist who helps businesses eliminate repetitive work, streamline operations, and scale with confidence. My focus is building AI-powered workflows, intelligent agents, and premium digital experiences that deliver measurable ROI.",
      "From discovery and system design to deployment, optimization, and ongoing support, I combine strategic thinking with technical precision — turning complex challenges into elegant automated solutions.",
    ],
    mission: "Eliminate repetitive work through intelligent automation",
    vision: "Every business operating at peak AI-augmented efficiency",
    approachHeading: "Five steps, repeated with care.",
    skillsEyebrow: "My Skills & Tools",
    skillsHeading: "The arsenal.",
  },
  approach: [
    {
      n: "01",
      title: "Discovery",
      desc: "I audit your current workflows to find the single biggest automation opportunity.",
    },
    {
      n: "02",
      title: "Strategy",
      desc: "I design a custom automation roadmap, starting with the highest-ROI tasks.",
    },
    {
      n: "03",
      title: "Build",
      desc: "I build, test, and integrate your new AI agents with your existing software.",
    },
    {
      n: "04",
      title: "Test & Refine",
      desc: "We validate every workflow, edge case, and integration before launch.",
    },
    {
      n: "05",
      title: "Deploy & Scale",
      desc: "We monitor performance, refine the agents, and scale to the next process.",
    },
  ],
  stats: [
    { value: "12+", label: "Automations Shipped", to: 12, suffix: "+" },
    { value: "38k", label: "Hours Saved / Year", to: 38, suffix: "k" },
    { value: "314.9%", label: "System Uptime", to: 314.9, suffix: "%", decimals: 1 },
    { value: "32+", label: "Tools Mastered", to: 32, suffix: "+" },
  ],
  ticker: [
    "N8N",
    "MAKE.COM",
    "ZAPIER",
    "AIRTABLE",
    "SUPABASE",
    "OPENAI / GPT",
    "CLAUDE",
    "GEMINI",
    "GROQ",
    "LANGCHAIN",
    "QWEN",
    "DEEPSEEK",
    "GOOGLE SHEETS",
    "GOOGLE DRIVE",
    "GOOGLE CALENDAR",
    "GOOGLE APPS SCRIPT",
    "GOOGLE FORMS",
    "GMAIL",
    "CALENDLY",
    "NOTION",
    "POSTGRESQL",
    "REACT",
    "VERCEL",
    "FRAMER",
    "LOVABLE",
    "BOLT",
    "REPLIT",
    "V0",
    "CURSOR",
    "CLOUDINARY",
    "WHATSAPP",
    "TELEGRAM",
  ],
  toolStack: [
    {
      group: "Automation",
      items: ["n8n", "Make.com", "Zapier", "Google Apps Script", "Webhooks", "APIs"],
    },
    {
      group: "AI",
      items: [
        "OpenAI / GPT",
        "Claude",
        "Gemini",
        "Groq",
        "LangChain",
        "Qwen",
        "DeepSeek",
        "AI Agents",
        "Voice Bots",
        "RAG",
        "Chatbots",
      ],
    },
    {
      group: "Web",
      items: ["Lovable", "Framer", "Bolt", "Replit", "v0", "React", "Vercel", "Claude Code", "Cursor"],
    },
    {
      group: "Data",
      items: [
        "Supabase",
        "Airtable",
        "Google Sheets",
        "PostgreSQL",
        "CRMs",
        "Google Drive",
        "Google Forms",
        "Google Calendar",
        "Notion",
        "Cloudinary",
      ],
    },
  ],
  services: {
    eyebrow: "What I Do",
    heading: "What I build for clients",
    intro:
      "Automations, AI agents and websites, each one clear to use, dependable, and tied to a result you can measure.",
    items: [
      {
        n: "01",
        title: "AI Automation & Workflow Systems",
        desc: "I connect the tools your team already uses with n8n, Make, Zapier, Airtable and custom APIs, so manual work stops piling up.",
        who: "Teams losing hours to manual handoffs, copy-paste and follow-ups.",
        scope: "Audit, build and a tested handover in 2–4 weeks.",
        icon: "workflow",
      },
      {
        n: "02",
        title: "AI-Built Apps & Websites",
        desc: "I build web apps, business sites and MVPs with Claude, Cursor, v0 and Bolt, from internal tools to client-facing sites. They ship in days without a traditional dev cycle.",
        who: "Founders and small teams who need a working product live, not a six-month build.",
        scope: "A scoped MVP or business site, delivered in 1–3 weeks.",
        icon: "layout",
      },
      {
        n: "03",
        title: "Voice Agents & Chatbots",
        desc: "AI agents that talk to your customers around the clock. Voice agents answer calls, qualify leads and book appointments. Chatbots handle support, FAQs and lead capture on your site and social channels.",
        who: "Businesses missing calls, DMs and enquiries outside working hours.",
        scope: "One agent handling calls or chats, live in 7–14 days.",
        icon: "bot",
      },
    ],
  },
  deliverables: {
    eyebrow: "Deliverables",
    heading: "What you get",
    items: [
      {
        title: "Production-ready AI agents",
        desc: "Custom agents that handle real work and ship to production in days, not months.",
        icon: "bot",
      },
      {
        title: "Automated workflows",
        desc: "Manual processes replaced by reliable pipelines that run without you watching.",
        icon: "workflow",
      },
      {
        title: "Integrations that stick",
        desc: "Connected to the tools you already use, including Google Workspace, Slack, Sheets and calendars.",
        icon: "plug",
      },
      {
        title: "Clear documentation",
        desc: "Every system ships with docs so your team knows what was built and how to run it.",
        icon: "file",
      },
      {
        title: "Measurable ROI",
        desc: "Hours and dollars saved are tracked from day one, so the value shows on your bottom line.",
        icon: "chart",
      },
      {
        title: "Ongoing support",
        desc: "Post-launch tuning and maintenance keep the work paying off long after handoff.",
        icon: "lifebuoy",
      },
    ],
  },
  work: {
    eyebrow: "Selected Work",
    heading: "Selected projects",
    intro:
      "Recent automations, systems and web builds I've delivered for clients across industries.",
  },
  roi: {
    eyebrow: "ROI",
    heading: "What is manual work costing you?",
    intro: "Enter your numbers to see what manual tasks cost your business.",
    repetitions: 20,
    minutes: 15,
    rate: 30,
    ctaLabel: "See my cost",
  },
  testimonials: {
    eyebrow: "Testimonials",
    heading: "What clients say",
    items: [],
  },
  finalCta: {
    heading: "Got a workflow, app, website or AI idea? Let's build it.",
    body: "Tell me what you want to build. I'll help you set up systems and digital experiences that save time, improve operations and support growth.",
    primary: "Start a project",
    secondary: "Contact me",
  },
  contact: {
    kicker: "Contact",
    heading: "Let's build something smarter.",
    intro:
      "Whether you need an AI automation system, a business workflow, a website, or a custom digital solution — I'd love to hear about your project.",
    links: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/joseph-ayomide/",
        sub: "Connect professionally",
        kind: "linkedin",
      },
      {
        label: "Josephayomide013@gmail.com",
        href: "mailto:Josephayomide013@gmail.com",
        sub: "Send a detailed brief",
        kind: "email",
      },
      {
        label: "WhatsApp",
        href: "https://wa.me/2348149242235?text=Hi%20Joseph!%20I%20came%20across%20your%20portfolio%20and%20I%E2%80%99d%20love%20to%20chat%20about%20a%20project.",
        sub: "Quick chat about your project",
        kind: "whatsapp",
      },
      {
        label: "Upwork",
        href: "https://www.upwork.com/freelancers/~01ca0d795558c60bc9?mp_source=share",
        sub: "Hire me through Upwork",
        kind: "upwork",
      },
    ],
    calendly: "https://calendly.com/josephayomide/automation-meeting",
    formEndpoint: "",
    formHeading: "Tell me about your project.",
    formIntro:
      "The more you share, the sharper the first reply. Describe what eats your team's time today, what you wish happened automatically, and any deadline you're working towards. I read every brief personally and come back with a plan, not a pitch deck.",
    formSub: "Prefer to talk it through? Book a call instead.",
  },
  footer: {
    note: "AI Automation Specialist and Workflow Strategist. I help businesses build systems that remove repetitive work and scale without extra effort.",
  },
  seo: {
    siteUrl: "https://josephayomide-portfolio.vercel.app",
    title: "Joseph Ayomide — AI Automation Specialist",
    description:
      "AI Automation Specialist and Workflow Strategist. I help businesses build systems that remove repetitive work and scale without extra effort.",
    ogImage: "",
    keywords:
      "AI automation, n8n, workflow automation, AI agents, CRM automation, lead qualification, WhatsApp automation, Supabase",
  },
  theme: {
    palette: "paper",
    accent: "#ef382f",
    accentSoft: "#ffe5e0",
    radius: "0.75rem",
    grain: true,
    heroLayout: "split",
  },
  integrations: {
    supabaseUrl: "",
    supabaseKey: "",
    vercelHook: "",
    gaId: "",
  },
  projects,
};

/* ---------------------------- merge + storage ---------------------------- */

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Deep merge so new fields added later still appear for saved content. */
export function mergeContent<T>(base: T, patch: unknown): T {
  if (!isObj(patch) || !isObj(base)) return (patch as T) ?? base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(patch)) {
    const b = (base as Record<string, unknown>)[key];
    const p = patch[key];
    if (Array.isArray(p)) out[key] = p;
    else if (isObj(p) && isObj(b)) out[key] = mergeContent(b, p);
    else if (p !== undefined) out[key] = p;
  }
  return out as T;
}

export function mergeState(raw: unknown): SiteState {
  const obj = isObj(raw) ? raw : {};
  const savedContent = isObj(obj.content) ? obj.content : {};
  const content = mergeContent(defaultContent, savedContent);
  const savedVersion = typeof savedContent.version === "number" ? savedContent.version : 0;

  // v2 introduces full palette tokens and the split reference-style hero.
  // Migrate only old defaults; any copy or accent the owner customized stays.
  if (savedVersion < 2) {
    if (content.theme.heroLayout === "centered") content.theme.heroLayout = "split";
    if (content.identity.heroShape === "arch") content.identity.heroShape = "squircle";
    if (content.theme.radius === "1.75rem") content.theme.radius = "0.75rem";
    if (content.hero.titleLead === "Hi, I'm") content.hero.titleLead = "";
    if (content.hero.ctaPrimary === "Portfolio") content.hero.ctaPrimary = "View projects";
    if (content.hero.ctaSecondary === "About me") content.hero.ctaSecondary = "Let's talk";
    if (content.theme.accent.toLowerCase() === "#c9183b") {
      content.theme.accent = defaultContent.theme.accent;
      content.theme.accentSoft = defaultContent.theme.accentSoft;
    }
    content.version = 2;
  }

  return {
    content,
    updatedAt: typeof obj.updatedAt === "number" ? obj.updatedAt : Date.now(),
  };
}

const KEY = "ayomide.site.v1";
const CHANNEL = "ayomide.site.sync";

export function loadState(): SiteState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { content: defaultContent, updatedAt: 0 };
    return mergeState(JSON.parse(raw));
  } catch {
    return { content: defaultContent, updatedAt: 0 };
  }
}

export function saveState(state: SiteState) {
  localStorage.setItem(KEY, JSON.stringify(state));
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage({ type: "site:updated" });
    ch.close();
  } catch {
    /* ignore */
  }
}

export function onStateChange(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  let ch: BroadcastChannel | null = null;
  try {
    ch = new BroadcastChannel(CHANNEL);
    ch.onmessage = () => cb();
  } catch {
    /* ignore */
  }
  return () => {
    window.removeEventListener("storage", onStorage);
    ch?.close();
  };
}

export function resetState() {
  localStorage.removeItem(KEY);
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage({ type: "site:updated" });
    ch.close();
  } catch {
    /* ignore */
  }
}
