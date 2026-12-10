import { useState } from "react";
import { useContent } from "../lib/store";
import { Button, Eyebrow } from "../components/ui";
import { Rise } from "../components/motion/prim";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Terminal,
} from "lucide-react";
import { track } from "../lib/analytics";
import { hasBackend, submitEnquiry } from "../lib/remote";
import { gmailComposeFor, mailtoFor } from "../lib/contact";
import { BrandMark, brandColor, type BrandKey } from "../components/BrandMark";
import { Link } from "../lib/router";

const needs = ["Automation / workflow", "App or website", "Voice agent / chatbot", "CRM / leads", "Not sure yet"];
const budgets = ["Not sure yet", "Under $1,000", "$1,000 – $3,000", "$3,000 – $7,000", "$7,000+"];

type Lead = {
  id: string;
  name: string;
  email: string;
  need: string;
  budget: string;
  details: string;
  at: number;
  status: "new" | "read";
};

export const LEADS_KEY = "ayomide.leads.v1";

export function ContactPage() {
  const { contact, identity } = useContent();
  const [form, setForm] = useState({ name: "", email: "", need: needs[0], budget: budgets[0], details: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ending, setEnding] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const lead: Lead = {
      id: crypto.randomUUID(),
      ...form,
      at: Date.now(),
      status: "new",
    };
    try {
      const raw = localStorage.getItem(LEADS_KEY);
      const list: Lead[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(LEADS_KEY, JSON.stringify([lead, ...list].slice(0, 200)));
    } catch {
      /* ignore */
    }
    track("contact_submit", { need: form.need });
    setSending(true);
    // the real inbox: Supabase writes, so no enquiry is ever lost in a
    // single browser
    if (hasBackend()) {
      await submitEnquiry({
        name: form.name,
        email: form.email,
        budget: form.budget,
        service: form.need,
        message: form.details || "(no details provided)",
        source: "contact-page",
      });
    }
    setSending(false);
    if (contact.formEndpoint) {
      try {
        await fetch(contact.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(form),
        });
      } catch {
        /* message still stored locally */
      }
    }
    setSent(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="pt-[5.5rem]">
      <section className="relative overflow-hidden py-14 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[26rem] w-[50rem] -translate-x-1/2 rounded-[50%] bg-[var(--accent-soft)]/60 blur-3xl"
        />
        <div className="container-x relative">
          <Rise>
            <p className="eyebrow text-ink/45">{contact.kicker}</p>
            <h1 className="display mt-3 max-w-2xl text-[clamp(2.3rem,5.6vw,4rem)] text-ink">
              Let's build something <span className="accent-word">smarter.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-muted">{contact.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#book-call"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.9rem] font-bold text-cream transition-transform hover:-translate-y-0.5"
              >
                <CalendarDays size={15} /> Book a 30-min call
              </a>
              <a
                href={contact.links.find((l) => l.kind === "whatsapp")?.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-[0.9rem] font-bold text-ink transition-colors hover:border-ink/30"
              >
                <BrandMark brand="whatsapp" size={15} /> Chat on WhatsApp
              </a>
            </div>
          </Rise>

          {/* channels */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {contact.links.map((l, i) => (
              <Rise key={l.label} delay={i * 60}>
                <a
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-1 hover:border-ink/25"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-lg bg-cream-deep text-ink/60 transition-all group-hover:scale-105"
                      style={{ ["--brand" as string]: brandColor(l.kind as BrandKey) }}
                    >
                      <BrandMark
                        brand={l.kind as BrandKey}
                        size={17}
                        className="transition-colors group-hover:text-[var(--brand)]"
                      />
                    </span>
                    <ArrowUpRight size={15} className="text-ink/20 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-8">
                    <p className="break-all text-[0.88rem] font-extrabold leading-tight text-ink">
                      {l.kind === "email" ? identity.email : l.label}
                    </p>
                    <p className="mt-1 text-[0.75rem] text-muted">{l.sub}</p>
                  </div>
                </a>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* form + terminal */}
      <section className="pb-16">
        <div className="container-x grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <Rise>
            <div className="card p-6 sm:p-8">
              {sent ? (
                <div className="grid place-items-center py-14 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Check size={26} strokeWidth={3} />
                  </span>
                  <h2 className="display mt-5 text-[1.7rem] text-ink">Message ready.</h2>
                  <p className="mt-2 max-w-sm text-[0.92rem] leading-relaxed text-muted">
                    Thanks, {form.name.split(" ")[0] || "friend"}. Your details are saved. To reach me directly,
                    send the same brief by email or WhatsApp.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <a
                      href={mailtoFor(identity.email, {
                        service: form.need,
                        details: form.details,
                        budget: form.budget,
                        name: form.name,
                        email: form.email,
                      })}
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[0.84rem] font-bold text-cream"
                    >
                      <Mail size={14} /> Open in email
                    </a>
                    <a
                      href={gmailComposeFor(identity.email, {
                        service: form.need,
                        details: form.details,
                        budget: form.budget,
                        name: form.name,
                        email: form.email,
                      })}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[0.84rem] font-bold text-ink"
                    >
                      Open in Gmail
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setForm({ name: "", email: "", need: needs[0], budget: budgets[0], details: "" });
                      }}
                      className="rounded-full border border-line px-5 py-2.5 text-[0.84rem] font-bold text-ink/70"
                    >
                      Send another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid gap-4">
                  <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
                    <div className="min-w-0">
                      <Eyebrow>Project brief</Eyebrow>
                      <h2 className="display mt-2 text-[1.7rem] leading-tight text-ink">{contact.formHeading}</h2>
                      <p className="mt-3 max-w-lg text-[0.9rem] leading-relaxed text-muted">{contact.formIntro}</p>
                      <p className="mt-3 text-[0.8rem] font-bold text-ink/45">{contact.formSub}</p>
                    </div>
                    <Terminal size={20} className="mt-1 shrink-0 text-ink/20" />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="name">
                        Your Name
                      </label>
                      <input
                        id="name"
                        required
                        className="field"
                        placeholder="Ada Obi"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="email">
                        Email Address
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        className="field"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="need">
                        What do you need?
                      </label>
                      <select
                        id="need"
                        className="field"
                        value={form.need}
                        onChange={(e) => setForm({ ...form, need: e.target.value })}
                      >
                        {needs.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="budget">
                        Budget (optional)
                      </label>
                      <select
                        id="budget"
                        className="field"
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                      >
                        {budgets.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label" htmlFor="details">
                      Project Details
                    </label>
                    <textarea
                      id="details"
                      required
                      rows={9}
                      className="field resize-y leading-relaxed"
                      placeholder="What is happening manually today, and what should happen on its own? Walk me through the workflow: who does it, how often, and how long it takes. Mention the tools involved, and anything that has to stay the same."
                      value={form.details}
                      onChange={(e) => setForm({ ...form, details: e.target.value })}
                    />
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-[0.72rem] text-muted">A few sentences is plenty to start.</p>
                      <p className="font-mono text-[0.68rem] text-ink/30">{form.details.length} characters</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Button type="submit" size="lg" disabled={sending}>
                      {sending ? "Sending…" : "Send Message"}
                    </Button>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-ink/50 transition-colors hover:text-ink"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      {copied ? "Email copied" : "Copy my email"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Rise>

          {/* terminal card */}
          <Rise delay={90}>
            <div className="overflow-hidden rounded-[1.75rem] border border-ink/20 bg-ink text-cream">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-3 font-mono text-[0.66rem] text-cream/40">
                  contact@ayomide-joseph: ~/new-project
                </span>
              </div>
              <div className="p-6 font-mono text-[0.82rem] leading-relaxed">
                <p className="text-[var(--accent-2)]">$ whoami</p>
                <p className="text-cream/75">{identity.name} — {identity.role}</p>
                <p className="mt-4 text-[var(--accent-2)]">$ status</p>
                <p className="text-cream/75">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-mint align-middle" />
                  {identity.availability}
                </p>
                <p className="mt-4 text-[var(--accent-2)]">$ contact --list</p>
                <div className="mt-1 grid gap-1.5">
                  {contact.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer noopener"
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-cream/70 transition-colors hover:bg-white/5 hover:text-cream"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 text-cream/45">
                          <BrandMark brand={l.kind as BrandKey} size={12} />
                        </span>
                        <span className="truncate">{l.kind === "email" ? identity.email : l.label}</span>
                      </span>
                      <span className="shrink-0 text-cream/25">↗</span>
                    </a>
                  ))}
                </div>
                <p className="mt-4 text-[var(--accent-2)]">$ open book-a-call</p>
                <a href="#book-call" className="text-cream/75 underline-offset-4 hover:text-cream hover:underline">
                  Prefer to talk? Book a call
                </a>
                <p className="mt-4 flex items-center gap-2 text-[var(--accent-2)]">
                  $ <span className="inline-block h-4 w-2 animate-pulse bg-[var(--accent-2)] align-middle" />
                </p>
              </div>
            </div>
          </Rise>
        </div>
      </section>

      {/* booking */}
      <section id="book-call" className="scroll-mt-28 pb-20">
        <div className="container-x">
          <div className="overflow-hidden rounded-[1.75rem] border border-line bg-cream-deep/50">
            <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div className="p-7 sm:p-10">
                <Eyebrow>Book a call</Eyebrow>
                <h2 className="display mt-3 text-[1.9rem] text-ink">Pick a time that works for you.</h2>
                <p className="mt-3 max-w-md text-[0.94rem] leading-relaxed text-muted">
                  See my live availability below and grab a 30-minute slot to dig into your project. Powered by
                  Calendly, synced to my Google Calendar.
                </p>
                {contact.calendly ? (
                  <Button href={contact.calendly} target="_blank" rel="noreferrer noopener" size="lg" className="mt-6">
                    Open Calendly
                  </Button>
                ) : (
                  <div className="mt-6 rounded-xl border border-dashed border-line bg-white/60 p-4">
                    <p className="text-[0.82rem] font-bold text-ink">Calendly link not connected yet</p>
                    <p className="mt-1 text-[0.78rem] text-muted">
                      Add your booking link in Admin → Contact and this panel becomes a live scheduler.
                    </p>
                  </div>
                )}
              </div>
              <div className="relative min-h-[16rem] bg-white p-3">
                {contact.calendly ? (
                  <iframe
                    title="Calendly booking"
                    src={contact.calendly}
                    className="h-[22rem] w-full rounded-xl border-0"
                    loading="lazy"
                  />
                ) : (
                  <div className="grid h-full min-h-[15rem] place-items-center rounded-xl bg-[linear-gradient(135deg,#f7f4ed,#efeade)]">
                    <div className="text-center">
                      <CalendarDays size={22} className="mx-auto text-ink/25" />
                      <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink/30">
                        Calendly
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-[0.8rem] text-muted">
            Prefer email? <Link to="/contact" className="font-bold text-ink underline-offset-4 hover:underline">Write a brief</Link>{" "}
            and it lands straight in my inbox.
          </p>
        </div>
      </section>

      {ending && <span className="sr-only">{ending}</span>}
    </div>
  );
}
