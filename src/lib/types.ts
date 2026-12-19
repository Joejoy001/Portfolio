import type { PaletteId } from "./palettes";

export type Service = {
  n: string;
  title: string;
  desc: string;
  who: string;
  scope: string;
  icon: string;
};

export type Deliverable = {
  title: string;
  desc: string;
  icon: string;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  problem: string;
  result: string;
  tools: string[];
  toolsFull: string[];
  image: string;
  cardImageCaption?: string;
  overview: string;
  solution: string;
  impact: string[];
  featured: boolean;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
};

export type Stat = {
  value: string;
  label: string;
  /** numeric target for the count-up animation */
  to?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
};

export type ApproachStep = {
  n: string;
  title: string;
  desc: string;
};

export type ToolGroup = { group: string; items: string[] };

export type ContactLink = {
  label: string;
  href: string;
  sub: string;
  kind: "linkedin" | "email" | "whatsapp" | "upwork" | "calendar" | "link";
};

export type SiteContent = {
  version: number;
  identity: {
    name: string;
    firstName: string;
    role: string;
    role2: string;
    email: string;
    monogram: string;
    location: string;
    availability: string;
    heroImage: string;
    aboutImage: string;
    heroShape: "arch" | "circle" | "squircle";
  };
  hero: {
    kicker: string;
    titleLead: string;
    titleName: string;
    titleTail: string;
    subhead: string;
    quoteLabel: string;
    quote: string;
    currently: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    intro: string[];
    mission: string;
    vision: string;
    approachHeading: string;
    skillsEyebrow: string;
    skillsHeading: string;
  };
  approach: ApproachStep[];
  stats: Stat[];
  ticker: string[];
  toolStack: ToolGroup[];
  services: { eyebrow: string; heading: string; intro: string; items: Service[] };
  deliverables: { eyebrow: string; heading: string; items: Deliverable[] };
  work: { eyebrow: string; heading: string; intro: string };
  roi: {
    eyebrow: string;
    heading: string;
    intro: string;
    repetitions: number;
    minutes: number;
    rate: number;
    ctaLabel: string;
  };
  testimonials: { eyebrow: string; heading: string; items: Testimonial[] };
  finalCta: { heading: string; body: string; primary: string; secondary: string };
  contact: {
    kicker: string;
    heading: string;
    intro: string;
    links: ContactLink[];
    calendly: string;
    formEndpoint: string;
    formHeading: string;
    formIntro: string;
    formSub: string;
  };
  footer: { note: string };
  seo: {
    siteUrl: string;
    title: string;
    description: string;
    ogImage: string;
    keywords: string;
  };
  theme: {
    palette: PaletteId;
    accent: string;
    accentSoft: string;
    radius: string;
    grain: boolean;
    heroLayout: "centered" | "split";
  };
  integrations: {
    supabaseUrl: string;
    supabaseKey: string;
    vercelHook: string;
    gaId: string;
  };
  projects: Project[];
};

export type SiteState = {
  content: SiteContent;
  updatedAt: number;
};
