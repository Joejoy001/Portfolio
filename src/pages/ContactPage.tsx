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
} from "lucide-react";
import { track } from "../lib/analytics";
import { hasBackend, submitEnquiry } from "../lib/remote";
import { gmailComposeFor, mailtoFor } from "../lib/contact";
import { BrandMark, brandColor, type BrandKey } from "../components/BrandMark";
import { Link } from "../lib/router";

/** Scrolls to a section on THIS page. Deliberately does not touch the URL hash:
    hash navigation used to bounce people back to the homepage from here. */
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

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

/** Web3Forms access key. Public by design — it is an alias for the inbox and
    only allows sending mail to the owner, never reading submissions. Replaced
    at build time by VITE_WEB3FORMS_KEY, with the literal as a safety net so a
    missing env var cannot silently disable the form. */
const WEB3FORMS_KEY =
  (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ||
  "REPLACE_WITH_WEB3FORMS_ACCESS_KEY";

export function ContactPage() {
  const { contact, identity } = useContent();
  const [form, setForm] = useState({ name: "", email: "", need: needs[0], budget: budgets[0], details: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ending, setEnding] = useState<string | null>(null);
  /** Set when delivery could not be confirmed. `null` means we never tried or it worked. */
  const [deliveryError, setDeliveryError] = useState<{ code: string; error: string; detail?: string } | null>(null);
  const [stored, setStored] = useState<"remote" | "local" | "none">("none");
  /** Which fields the browser refused. Shown inline, next to the button. */
  const [missing, setMissing] = useState<string[]>([]);

  const FIELD_LABELS: Record<string, string> = {
    name: "Your Name",
    email: "Email Address",
    details: "Project Details",
  };

  /** Browser validation happens before onSubmit runs, so a blocked submit used
      to fail in total silence: the native bubble appears beside the field at
      the TOP of a long form, while the Send button sits far below. Anyone who
      had scrolled to the button saw nothing happen at all. This runs on every
      submit attempt and names what is missing, right where the button is. */
  const onInvalidCapture = (e: React.FormEvent) => {
    const target = e.target as HTMLElement | null;
    const id = target?.id;
    if (!id || !(id in FIELD_LABELS)) return;
    // Deliberately NOT calling checkValidity() here: it fires `invalid` again
    // and recurses until the stack overflows. Read the live value instead, and
    // let onChange clear the flag once the field has content.
    setMissing((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  /** Clear a field's "still needed" flag the moment it becomes valid. */
  const clearMissing = (id: string) => {
    setMissing((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : prev));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // native constraint validation has already passed by the time we get here
    setMissing([]);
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
    setDeliveryError(null);

    // 1. Archive in Supabase so the enquiry survives even if email fails. This
    //    is a backup, not the notification path — the previous code treated it
    //    as both, so a successful save looked like a received message.
    let storedAs: "remote" | "local" | "none" = "none";
    if (hasBackend()) {
      const result = await submitEnquiry({
        name: form.name,
        email: form.email,
        budget: form.budget,
        service: form.need,
        message: form.details || "(no details provided)",
        source: "contact-page",
      });
      storedAs = result.stored;
    }
    setStored(storedAs);

    // 2. Actually deliver it. Web3Forms is called from the browser on purpose:
    //    its server-side mode needs a paid plan and IP whitelisting, and the
    //    access key is public by design (it only permits mailing this inbox).
    //    It also lifts the domain requirement Resend imposes, which is what was
    //    blocking delivery to a plain Gmail address.
    let delivered = false;
    let failure: { code: string; error: string; detail?: string } | null = null;

    if (!WEB3FORMS_KEY) {
      failure = {
        code: "not_configured",
        error: "Email delivery is not configured yet.",
      };
    } else {
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `New enquiry — ${form.need}`,
            from_name: "Portfolio contact form",
            name: form.name,
            email: form.email,
            service: form.need,
            budget: form.budget,
            message: form.details || "(no details provided)",
            source: "contact-page",
            // Web3Forms' own honeypot must be the literal string "true" when a
            // bot fills it. Our hidden input has no value unless a bot writes one.
            botcheck: (document.getElementById("bot-trap") as HTMLInputElement | null)?.value
              ? "true"
              : undefined,
          }),
        });
        const payload = (await response.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
        };
        delivered = Boolean(response.ok && payload.success);
        if (!delivered) {
          failure = {
            code: `http_${response.status}`,
            error: payload.message || "The mail service rejected the message.",
            detail: `HTTP ${response.status} — ${payload.message ?? "(no message)"}`,
          };
        }
      } catch (err) {
        failure = {
          code: "network",
          error: err instanceof Error ? err.message : "Could not reach the mail service.",
        };
      }
    }

    setSending(false);

    if (delivered) {
      setSent(true);
      return;
    }

    // Not delivered. Keep the visitor on the form with their text intact and
    // point them at the direct routes — never pretend it went through.
    setDeliveryError(failure);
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
            <p className="eyebrow text-ink/67">{contact.kicker}</p>
            <h1 className="display mt-3 max-w-2xl text-[clamp(2.3rem,5.6vw,4rem)] text-ink">
              Let's build something <span className="accent-word">smarter.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-muted">{contact.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToId("book-call")}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-[0.9rem] font-bold text-white transition-transform hover:-translate-y-0.5"
              >
                <CalendarDays size={15} /> Book a 30-min call
              </button>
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

          {/* channels — wide horizontal cards, two per row */}
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {contact.links.map((l, i) => (
              <Rise key={l.label} delay={i * 0.05}>
                <a
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
                  className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-white px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_20px_44px_-38px_rgba(16,19,26,.7)]"
                  style={{ ["--brand" as string]: brandColor(l.kind as BrandKey) }}
                >
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-cream/60 text-ink/62 transition-colors group-hover:border-transparent group-hover:bg-[var(--brand)]/10 group-hover:text-[var(--brand)]">
                    <BrandMark brand={l.kind as BrandKey} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block break-all text-[0.9rem] font-bold leading-snug text-ink">
                      {l.kind === "email" ? identity.email : l.label}
                    </span>
                    <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{l.sub}</span>
                  </span>
                </a>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* project brief — one full-width panel so the form gets the room */}
      <section id="project-brief" className="scroll-mt-28 pb-10">
        <div className="container-x">
          <Rise>
            <div className="card p-6 sm:p-9">
              {sent ? (
                <div className="grid place-items-center py-14 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Check size={26} strokeWidth={3} />
                  </span>
                  <h2 className="display mt-5 text-[1.7rem] text-ink">Message sent.</h2>
                  <p className="mt-2 max-w-sm text-[0.92rem] leading-relaxed text-muted">
                    Thanks, {form.name.split(" ")[0] || "friend"} — I have it in my inbox and I reply personally,
                    usually within a day. Want to talk sooner? Reach me directly.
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
                      className="rounded-full border border-line px-5 py-2.5 text-[0.84rem] font-bold text-ink/62"
                    >
                      Send another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} onInvalid={onInvalidCapture} noValidate={false} className="relative grid gap-4">
                  {/* Honeypot — hidden from people, filled by bots. Kept off-screen
                      rather than display:none, which naive bots skip. */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="bot-trap">Leave this empty</label>
                    <input id="bot-trap" name="botTrap" type="text" tabIndex={-1} autoComplete="off" />
                  </div>

                  {/* panel head: dot marker left, terminal motif right — as in the reference */}
                  <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-sans tabular-nums text-[0.8125rem] uppercase tracking-[0.18em] text-ink/67">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        Project brief
                      </p>
                      <h2 className="display mt-2 text-[clamp(1.55rem,2.8vw,2.05rem)] leading-tight text-ink">
                        {contact.formHeading}
                      </h2>
                    </div>
                    <span aria-hidden className="hidden shrink-0 font-sans tabular-nums text-[0.95rem] font-bold text-ink/62 sm:block">
                      {">_"}
                    </span>
                  </div>

                  <p className="max-w-3xl text-[0.9rem] leading-relaxed text-muted">{contact.formIntro}</p>

                  {deliveryError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/70 p-4"
                    >
                      <p className="display text-[1.05rem] text-ink">That didn't send.</p>
                      <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ink/75">
                        {deliveryError.code === "not_configured"
                          ? "Email delivery isn't set up on this site yet, so nothing has reached me. Please use one of the direct links below — this is on my side, not yours."
                          : deliveryError.error}
                      </p>
                      {stored === "remote" && deliveryError.code === "not_configured" && (
                        <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink/62">
                          Your message was still saved, so I will see it.
                        </p>
                      )}
                      {deliveryError.detail && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-[0.78rem] font-bold text-ink/62">
                            Provider response (needed to fix this)
                          </summary>
                          <pre className="mt-1.5 max-h-40 overflow-auto rounded-lg bg-ink/5 p-2.5 text-[0.72rem] leading-relaxed text-ink/72">
                            {deliveryError.detail}
                          </pre>
                        </details>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={mailtoFor(identity.email, {
                            service: form.need,
                            details: form.details,
                            budget: form.budget,
                            name: form.name,
                            email: form.email,
                          })}
                          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.8rem] font-bold text-cream"
                        >
                          <Mail size={13} /> Open in email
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
                          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[0.8rem] font-bold text-ink"
                        >
                          Open in Gmail
                        </a>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToId("book-call")}
                    className="w-fit text-[0.8rem] font-bold text-[var(--accent)] underline-offset-4 hover:underline"
                  >
                    Prefer to talk? Book a call
                  </button>

                  <div className="mt-2 grid gap-4 sm:grid-cols-2">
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
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (e.target.value.trim()) clearMissing("name");
                        }}
                        aria-invalid={missing.includes("name") || undefined}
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
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (e.target.value.trim()) clearMissing("email");
                        }}
                        aria-invalid={missing.includes("email") || undefined}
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
                      onChange={(e) => {
                        setForm({ ...form, details: e.target.value });
                        if (e.target.value.trim()) clearMissing("details");
                      }}
                      aria-invalid={missing.includes("details") || undefined}
                    />
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-[0.8125rem] text-muted">A few sentences is plenty to start.</p>
                      <p className="font-sans tabular-nums text-[0.8125rem] text-ink/60">{form.details.length} characters</p>
                    </div>
                  </div>

                  {missing.length > 0 && (
                    <div
                      role="alert"
                      aria-live="polite"
                      className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/70 px-4 py-3"
                    >
                      <p className="text-[0.88rem] font-bold text-ink">
                        Still needed: {missing.map((m) => FIELD_LABELS[m]).join(", ")}
                      </p>
                      <p className="mt-1 text-[0.84rem] leading-relaxed text-ink/72">
                        Fill that in above and press Send again — nothing has been submitted yet.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Button type="submit" size="lg" disabled={sending}>
                      {sending ? "Sending…" : "Send Message"}
                    </Button>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-ink/62 transition-colors hover:text-ink"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      {copied ? "Email copied" : "Copy my email"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Rise>
        </div>
      </section>

      {/* booking — reference layout: heading + copy, then the scheduler */}
      <section id="book-call" className="scroll-mt-28 pb-20">
        <div className="container-x">
          <Rise>
            <p className="eyebrow text-ink/67">Book a call</p>
            <h2 className="display mt-2.5 text-[clamp(1.7rem,3.4vw,2.4rem)] text-ink">
              Pick a time that <span className="accent-word">works for you.</span>
            </h2>
            <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
              See my live availability below and grab a 30-minute slot to dig into your project. Powered by Calendly,
              synced to my Google Calendar.
            </p>
          </Rise>

          <Rise delay={0.06}>
            <div className="mt-6 overflow-hidden rounded-[1.6rem] border border-line bg-white">
              {contact.calendly ? (
                <iframe
                  title="Calendly booking — pick a time"
                  src={contact.calendly}
                  className="h-[42rem] w-full border-0"
                  loading="lazy"
                />
              ) : (
                <div className="grid min-h-[24rem] place-items-center bg-bg-sunk p-8">
                  <div className="max-w-sm text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-line bg-white text-ink/65">
                      <CalendarDays size={20} />
                    </span>
                    <p className="mt-4 font-sans tabular-nums text-[0.8125rem] uppercase tracking-[0.18em] text-ink/62">Calendly</p>
                    <p className="mt-2 text-[0.92rem] font-bold text-ink">Booking link not connected yet</p>
                    <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">
                      Add it in Admin → Contact and this panel becomes a live scheduler, synced to your calendar.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToId("project-brief")}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[0.8rem] font-bold text-cream"
                    >
                      Write a brief instead
                      <ArrowUpRight size={13} strokeWidth={2.8} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Rise>
        </div>
      </section>

      {ending && <span className="sr-only">{ending}</span>}
    </div>
  );
}
