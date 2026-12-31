import { useCallback, useEffect, useMemo, useState } from "react";
import { useSite } from "../lib/store";
import { Link } from "../lib/router";
import { readEvents } from "../lib/analytics";
import { LEADS_KEY } from "../pages/ContactPage";
import {
  Accordion,
  Card,
  Field,
  ImagePicker,
  Input,
  SaveBadge,
  Textarea,
  Toast,
  Toggle,
} from "./ui";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  CircleUser,
  Eye,
  ExternalLink,
  FileText,
  Gauge,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Link2,
  ListOrdered,
  LogOut,
  Palette,
  Phone,
  Plus,
  Rocket,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Type,
  Wrench,
  Lock,
  Menu,
  X,
  Mail,
  MailOpen,
  RefreshCw,
  Database,
  Sun,
  Moon,
} from "lucide-react";
import type { Deliverable, Project, Service, SiteContent, Testimonial } from "../lib/types";
import { PALETTE_PRESETS, getPalette, isHexColor, mixHex } from "../lib/palettes";
import { useTheme } from "../lib/theme";
import { CopyEditor } from "./CopyEditor";
import { MediaEditor } from "./MediaEditor";
import {
  authConfigured,
  countUnread,
  changePassword,
  currentAdmin,
  deleteEnquiry,
  hasBackend,
  listEnquiries,
  markEnquiryRead,
  sendPasswordReset,
  signInAdmin,
  signOutAdmin,
  supabaseConfigured,
  type Enquiry,
} from "../lib/remote";

type Tab =
  | "overview"
  | "inbox"
  | "hero"
  | "about"
  | "services"
  | "projects"
  | "testimonials"
  | "contact"
  | "seo"
  | "theme"
  | "copy"
  | "media"
  | "settings"
  | "security";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={16} /> },
  { id: "inbox", label: "Inbox", icon: <Inbox size={16} /> },
  { id: "hero", label: "Home & Hero", icon: <Sparkles size={16} /> },
  { id: "copy", label: "All Copy", icon: <Type size={16} /> },
  { id: "media", label: "Images", icon: <ImageIcon size={16} /> },
  { id: "about", label: "About & Stats", icon: <CircleUser size={16} /> },
  { id: "services", label: "Services", icon: <Wrench size={16} /> },
  { id: "projects", label: "Projects", icon: <ListOrdered size={16} /> },
  { id: "testimonials", label: "Testimonials", icon: <Star size={16} /> },
  { id: "contact", label: "Contact & Links", icon: <Phone size={16} /> },
  { id: "seo", label: "SEO & Sharing", icon: <Search size={16} /> },
  { id: "theme", label: "Theme", icon: <Palette size={16} /> },
  { id: "settings", label: "Publishing", icon: <Settings size={16} /> },
  { id: "security", label: "Security", icon: <Lock size={16} /> },
];

const DEMO_PASSWORD = "stayfit2026";
const AUTH_KEY = "ayomide.admin.auth";

export function Admin() {
  const { content, update, publish, lastSaved, reset } = useSite();
  /* The demo flag only counts while no Supabase project is configured. With
     one configured, the session has to come from Supabase, so a stale
     demo flag left in this browser can never open the real admin. */
  const [authed, setAuthed] = useState(
    () => !supabaseConfigured() && sessionStorage.getItem(AUTH_KEY) === "1",
  );
  const [tab, setTab] = useState<Tab>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [pw, setPw] = useState("");
  const [email, setEmail] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const supabaseMode = authConfigured();

  // if Supabase auth is configured, trust its session instead of the local password
  useEffect(() => {
    if (!supabaseMode) return;
    currentAdmin().then((mail) => {
      if (mail) {
        setAdminEmail(mail);
        setAuthed(true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.body.style.background = "var(--color-bg)";
    // a token from an earlier visit can be expired or point at a deleted
    // user, which makes every request fail with "invalid credentials".
    // Drop it once on mount and let the fresh session decide.
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("ayomide.admin.session") && !key.endsWith("-code-verifier")) {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          const expires = parsed?.expires_at ?? 0;
          if (expires && expires * 1000 < Date.now()) localStorage.removeItem(key);
        }
      }
    } catch {
      /* storage unavailable — nothing to clean */
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  if (!authed) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4">
        <div className="w-full max-w-sm">
          <div className="rounded-[1.75rem] border border-line bg-paper p-7 shadow-[0_40px_80px_-60px_rgba(16,19,26,.7)]">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-inverse text-inverse-fg">
              <Lock size={18} />
            </span>
            <h1 className="display mt-5 text-[1.6rem] text-ink">Admin sign in</h1>
            <p className="mt-1 text-[0.86rem] text-muted">
              Manage every word, image and link on the site.
            </p>
            <form
              className="mt-6 grid gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (supabaseMode) {
                  /* When Supabase is wired up it is the only way in. This
                     must return on failure: previously a failed sign-in fell
                     through to the demo password and opened the panel, which
                     made the shipped demo password a universal back door. */
                  const res = await signInAdmin(email, pw);
                  if (!res.ok) {
                    setPwErr(res.message);
                    return;
                  }
                  const mail = await currentAdmin();
                  setAdminEmail(mail);
                  setAuthed(true);
                  return;
                }
                /* no Supabase configured: this is a throwaway local preview,
                   nothing is published and the banner says so */
                if (pw === DEMO_PASSWORD) {
                  sessionStorage.setItem(AUTH_KEY, "1");
                  setAuthed(true);
                } else {
                  setPwErr("Wrong password. Try the demo password below.");
                }
              }}
            >
              {supabaseMode && (
                <Field label="Email">
                  <input
                    type="email"
                    className="field"
                    autoFocus
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                  />
                </Field>
              )}
              <Field label="Password">
                <input
                  type="password"
                  className="field"
                  autoFocus={!supabaseMode}
                  autoComplete="current-password"
                  value={pw}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setPwErr("");
                  }}
                  placeholder="••••••••"
                />
              </Field>
              {pwErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2">
                  <p className="text-[0.78rem] font-bold leading-relaxed text-red-700">{pwErr}</p>
                  {email && (
                    <p className="mt-1 font-mono text-[0.68rem] text-red-500/80">trying: {email.trim().toLowerCase()}</p>
                  )}
                </div>
              )}
              <button
                type="submit"
                className="mt-1 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-extrabold text-white transition-transform hover:-translate-y-0.5"
              >
                Enter admin
              </button>
            </form>
            {supabaseMode ? (
              <div className="mt-5 rounded-xl bg-cream-deep/70 p-3">
                <p className="text-[0.72rem] font-bold text-ink/60">Owner sign-in</p>
                <p className="mt-1 text-[0.68rem] leading-relaxed text-ink/65">
                  Use the email and password for the site owner account. Forgot it? Send yourself a reset link.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await sendPasswordReset();
                    setPwErr(res.ok ? "" : res.message);
                    setToast({ msg: res.message, ok: res.ok });
                  }}
                  className="mt-2 text-[0.7rem] font-bold text-ink/60 underline decoration-ink/20 underline-offset-2 hover:text-ink"
                >
                  Email me a reset link
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-cream-deep/70 p-3">
                <p className="text-[0.72rem] font-bold text-ink/60">
                  Demo password: <span className="font-mono text-ink">{DEMO_PASSWORD}</span>
                </p>
                <p className="mt-1 text-[0.68rem] leading-relaxed text-ink/65">
                  Add Supabase keys to switch this to a real, secure admin login.
                </p>
              </div>
            )}
          </div>
          <Link to="/" className="mt-4 flex items-center justify-center gap-1.5 text-[0.8rem] font-bold text-ink/62 hover:text-ink">
            ← Back to site
          </Link>
        </div>
      </div>
    );
  }

  const leads = (() => {
    try {
      const raw = localStorage.getItem(LEADS_KEY);
      return raw ? (JSON.parse(raw) as { name: string; email: string; need: string; budget: string; details: string; at: number }[]) : [];
    } catch {
      return [];
    }
  })();
  const events = readEvents();

  const runPublish = async () => {
    setPublishing(true);
    const res = await publish();
    setPublishing(false);
    setToast({ msg: res.message, ok: res.ok });
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-[100rem] items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-paper text-ink lg:hidden"
            aria-label="Toggle menu"
          >
            {navOpen ? <X size={16} /> : <Menu size={16} />}
          </button>

          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-inverse text-inverse-fg">
              <Gauge size={17} />
            </span>
            <div className="leading-tight">
              <p className="text-[0.86rem] font-extrabold text-ink">Site Studio</p>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-ink/62">
                {content.identity.name}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {adminEmail && (
              <span className="hidden max-w-[10rem] truncate rounded-full bg-paper px-2.5 py-1 font-mono text-[0.62rem] text-ink/67 md:inline-block">
                {adminEmail}
              </span>
            )}
            <SaveBadge at={lastSaved} />
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[0.78rem] font-bold text-ink/62 transition-colors hover:text-ink sm:inline-flex"
            >
              <Eye size={14} /> View site
            </Link>
            <button
              type="button"
              onClick={runPublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-fill)] px-4 py-2 text-[0.8rem] font-extrabold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Rocket size={14} />
              {publishing ? "Publishing…" : "Publish"}
            </button>
            <button
              type="button"
              onClick={async () => {
                sessionStorage.removeItem(AUTH_KEY);
                if (supabaseMode) await signOutAdmin();
                setAuthed(false);
              }}
              className="grid h-8 w-8 place-items-center rounded-full text-ink/62 hover:bg-paper hover:text-ink"
              aria-label="Sign out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {!supabaseMode && (
        <div className="mx-auto mt-3 max-w-[100rem] px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5">
            <span className="text-[0.8rem] font-extrabold text-amber-900">Demo mode</span>
            <span className="text-[0.78rem] text-amber-800">
              Changes save to this browser only, and the password is public. Add Supabase keys under Publishing to
              make edits live and lock the panel to your account.
            </span>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[100rem] gap-6 px-4 py-6 sm:px-6">
        {/* sidebar */}
        <aside
          className={`${
            navOpen
              ? "fixed inset-x-4 top-[4.2rem] z-30 rounded-2xl border border-line bg-paper p-2 shadow-2xl"
              : "hidden"
          } lg:sticky lg:top-[4.6rem] lg:block lg:h-[calc(100vh-6rem)] lg:w-60 lg:shrink-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          <nav className="grid gap-0.5 lg:overflow-y-auto lg:pr-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setNavOpen(false);
                  window.scrollTo({ top: 0 });
                }}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.84rem] font-bold transition-colors ${
                  tab === t.id
                    ? "bg-inverse text-inverse-fg"
                    : "text-ink/60 hover:bg-paper hover:text-ink"
                }`}
              >
                <span className={tab === t.id ? "text-[var(--accent-2)]" : "text-ink/60"}>{t.icon}</span>
                {t.label}
              </button>
            ))}
            <div className="mt-3 border-t border-line pt-3">
              <Link
                to="/"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.84rem] font-bold text-ink/62 hover:bg-paper hover:text-ink"
              >
                <ExternalLink size={16} /> Open live site
              </Link>
            </div>
          </nav>
        </aside>

        {/* panel */}
        <div className="min-w-0 flex-1 pb-16">
          {tab === "overview" && (
            <Overview content={content} events={events} leads={leads} onJump={setTab} onPublish={runPublish} />
          )}
          {tab === "inbox" && (
            <InboxPanel onJump={setTab} />
          )}
          {tab === "security" && <SecurityPanel />}
          {tab === "hero" && <HeroEditor />}
          {tab === "copy" && <CopyEditor />}
          {tab === "media" && <MediaEditor />}
          {tab === "about" && <AboutEditor />}
          {tab === "services" && <ServicesEditor />}
          {tab === "projects" && <ProjectsEditor />}
          {tab === "testimonials" && <TestimonialsEditor />}
          {tab === "contact" && <ContactEditor />}
          {tab === "seo" && <SeoEditor />}
          {tab === "theme" && <ThemeEditor />}
          {tab === "settings" && (
            <SettingsEditor
              onReset={() => {
                if (confirm("Reset all content to the original copy? This cannot be undone.")) {
                  reset();
                  setToast({ msg: "Content reset to the original.", ok: true });
                }
              }}
              onToast={setToast}
            />
          )}
        </div>
      </div>

      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
    </div>
  );
}

/* ================================ overview ================================ */

function Overview({
  content,
  events,
  leads,
  onJump,
  onPublish,
}: {
  content: SiteContent;
  events: ReturnType<typeof readEvents>;
  leads: { name: string; email: string; need: string; budget: string; details: string; at: number }[];
  onJump: (t: Tab) => void;
  onPublish: () => void;
}) {
  const imageCount = useMemo(() => {
    const list = [content.identity.aboutImage, content.seo.ogImage];
    content.projects.forEach((p) => list.push(p.image));
    content.testimonials.items.forEach((t) => list.push(t.avatar));
    return list.filter(Boolean).length;
  }, [content]);

  const checks = [
    { label: "Hero artwork included", done: true, tab: "hero" as Tab },
    { label: "Project screenshots added", done: content.projects.every((p) => p.image), tab: "projects" as Tab },
    { label: "Testimonials collected", done: content.testimonials.items.length > 0, tab: "testimonials" as Tab },
    { label: "Calendly booking link set", done: Boolean(content.contact.calendly), tab: "contact" as Tab },
    { label: "Sharing image (OG) set", done: Boolean(content.seo.ogImage), tab: "seo" as Tab },
    { label: "Supabase publishing connected", done: Boolean(content.integrations.supabaseUrl), tab: "settings" as Tab },
  ];
  const score = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);

  const last7 = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { key: d.toISOString().slice(0, 10), n: 0 };
    });
    events.forEach((e) => {
      const k = new Date(e.at).toISOString().slice(0, 10);
      const hit = days.find((d) => d.key === k);
      if (hit) hit.n += 1;
    });
    return days;
  }, [events]);
  const peak = Math.max(1, ...last7.map((d) => d.n));

  return (
    <div className="grid gap-5">
      {/* welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-inverse p-6 text-inverse-fg sm:p-8">
        <div aria-hidden className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/30 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-inverse-fg/55">Welcome back</p>
            <h1 className="display mt-2 text-[1.9rem] text-inverse-fg sm:text-[2.4rem]">Your site, under control.</h1>
            <p className="mt-2 max-w-md text-[0.9rem] leading-relaxed text-inverse-fg/60">
              Edit copy, swap photos, add projects and publish — every change previews instantly on the live site.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onJump("hero")}
                className="rounded-full bg-[var(--accent-fill)] px-4 py-2.5 text-[0.82rem] font-extrabold text-white"
              >
                Edit the hero
              </button>
              <button
                type="button"
                onClick={onPublish}
                className="rounded-full border border-white/20 px-4 py-2.5 text-[0.82rem] font-bold text-inverse-fg hover:bg-white/10"
              >
                Publish changes
              </button>
            </div>
          </div>
          <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
            <p className="eyebrow text-[0.58rem] text-inverse-fg/55">Site readiness</p>
            <p className="display mt-1 text-[2.4rem] leading-none text-inverse-fg">
              {score}
              <span className="text-[1.2rem] text-inverse-fg/65">%</span>
            </p>
            <div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${score}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <BarChart3 size={16} />, label: "Site visits (7d)", value: last7.reduce((a, b) => a + b.n, 0) },
          { icon: <Inbox size={16} />, label: "New enquiries", value: leads.length },
          { icon: <ListOrdered size={16} />, label: "Projects", value: content.projects.length },
          { icon: <ImageIcon size={16} />, label: "Images uploaded", value: imageCount },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl border border-line bg-paper p-4">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-cream-deep text-ink/62">{m.icon}</span>
            <p className="display mt-3 text-[1.7rem] leading-none text-ink">{m.value}</p>
            <p className="mt-1 text-[0.74rem] font-bold text-muted">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* checklist */}
        <Card title="Make it better" desc="The six things that lift a portfolio the most.">
          <div className="grid gap-2">
            {checks.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => onJump(c.tab)}
                className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-left transition-colors hover:bg-cream/70"
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                    c.done ? "bg-mint text-white" : "border border-ink/15 bg-cream"
                  }`}
                >
                  {c.done && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </span>
                <span className={`flex-1 text-[0.84rem] font-bold ${c.done ? "text-ink/65 line-through" : "text-ink"}`}>
                  {c.label}
                </span>
                <Plus size={13} className="text-ink/60" />
              </button>
            ))}
          </div>
        </Card>

        <div className="grid content-start gap-5">
          <Card title="Interest, last 7 days" desc="Clicks on ROI, contact and project links.">
            <div className="flex h-32 items-end gap-2">
              {last7.map((d) => (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-[var(--accent)]/85 transition-all"
                      style={{ height: `${(d.n / peak) * 100}%`, minHeight: 4 }}
                      title={`${d.n} events`}
                    />
                  </div>
                  <span className="font-mono text-[0.58rem] text-ink/62">
                    {new Date(d.key).toLocaleDateString("en", { weekday: "short" }).slice(0, 2)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Latest enquiries" desc="Submitted through the contact form.">
            {leads.length === 0 ? (
              <p className="rounded-xl bg-cream/70 p-4 text-[0.8rem] text-muted">
                No enquiries yet — they appear here the moment someone sends a brief.
              </p>
            ) : (
              <div className="grid gap-2">
                {leads.slice(0, 3).map((l, i) => (
                  <div key={i} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[0.82rem] font-extrabold text-ink">{l.name}</p>
                      <span className="font-mono text-[0.62rem] text-ink/62">
                        {new Date(l.at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[0.72rem] text-muted">{l.email}</p>
                    <p className="mt-1 line-clamp-2 text-[0.74rem] text-ink/60">{l.details}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ================================== hero ================================== */

function HeroEditor() {
  const { content, update } = useSite();
  return (
    <div className="grid gap-5">
      <Card title="Hero artwork" desc="This full-width black-and-white portrait with a warm red glow is the fixed homepage backdrop. Your headline, role, contact details, and calls to action remain editable below.">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <figure className="overflow-hidden rounded-2xl border border-line bg-[#090909]">
            <img
              src="/hero/hero-backdrop.png"
              alt="Black-and-white portrait against a dark red glow, used as the homepage hero backdrop"
              width={1440}
              height={720}
              className="aspect-[2/1] w-full object-cover"
            />
            <figcaption className="p-3 text-[0.74rem] font-semibold text-muted">
              Included in the website bundle and displayed edge to edge on the homepage.
            </figcaption>
          </figure>
          <div className="grid content-start gap-4">
            <ImagePicker
              label="About section photo"
              value={content.identity.aboutImage}
              onChange={(v) => update((d) => void (d.identity.aboutImage = v))}
              aspect="aspect-[4/5]"
              placeholder="Upload a portrait for About"
              hint="Used in the About section."
            />
            <Field label="Availability" hint="Shown beside the greeting and in the hero contact strip.">
              <Input value={content.identity.availability} onChange={(v) => update((d) => void (d.identity.availability = v))} />
            </Field>
            <Field label="Monogram" hint="Two letters used on the logo and the photo placeholder.">
              <Input value={content.identity.monogram} onChange={(v) => update((d) => void (d.identity.monogram = v.slice(0, 3)))} />
            </Field>
          </div>
        </div>
      </Card>

      <Card title="Headline" desc="The opening headline puts the lead-in and first name in white, with the rest of your name highlighted in warm orange.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Lead-in" hint="Prefix before your name. Leave blank to use “I'm”.">
            <Input value={content.hero.titleLead} onChange={(v) => update((d) => void (d.hero.titleLead = v))} />
          </Field>
          <Field label="Your name">
            <Input value={content.hero.titleName} onChange={(v) => update((d) => void (d.hero.titleName = v))} />
          </Field>
          <Field label="Role override (optional)" hint="Overrides your main role in the line below your name, e.g. Product Designer.">
            <Input value={content.hero.titleTail} onChange={(v) => update((d) => void (d.hero.titleTail = v))} />
          </Field>
        </div>
        <div className="mt-4 grid gap-4">
          <Field label="Subhead">
            <Textarea value={content.hero.subhead} onChange={(v) => update((d) => void (d.hero.subhead = v))} rows={3} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Greeting status" hint="Shown beside the greeting at the top of the hero.">
              <Input value={content.hero.kicker} onChange={(v) => update((d) => void (d.hero.kicker = v))} />
            </Field>
            <Field label="Primary button">
              <Input value={content.hero.ctaPrimary} onChange={(v) => update((d) => void (d.hero.ctaPrimary = v))} />
            </Field>
            <Field label="Secondary button">
              <Input value={content.hero.ctaSecondary} onChange={(v) => update((d) => void (d.hero.ctaSecondary = v))} />
            </Field>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ================================== about ================================= */

function AboutEditor() {
  const { content, update } = useSite();
  return (
    <div className="grid gap-5">
      <Card title="Identity" desc="Name, role and where you work from.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <Input value={content.identity.name} onChange={(v) => update((d) => void (d.identity.name = v))} />
          </Field>
          <Field label="First name (logo)">
            <Input value={content.identity.firstName} onChange={(v) => update((d) => void (d.identity.firstName = v))} />
          </Field>
          <Field label="Role">
            <Input value={content.identity.role} onChange={(v) => update((d) => void (d.identity.role = v))} />
          </Field>
          <Field label="Second role">
            <Input value={content.identity.role2} onChange={(v) => update((d) => void (d.identity.role2 = v))} />
          </Field>
          <Field label="Location">
            <Input value={content.identity.location} onChange={(v) => update((d) => void (d.identity.location = v))} />
          </Field>
          <Field label="Public email">
            <Input value={content.identity.email} onChange={(v) => update((d) => void (d.identity.email = v))} />
          </Field>
        </div>
      </Card>

      <Card title="About page copy" desc="Lives on its own /about route, organised like the live site.">
        <div className="grid gap-4">
          <Field label="Page eyebrow">
            <Input value={content.about.eyebrow} onChange={(v) => update((d) => void (d.about.eyebrow = v))} />
          </Field>
          <Field label="Headline">
            <Textarea rows={2} value={content.about.heading} onChange={(v) => update((d) => void (d.about.heading = v))} />
          </Field>
          <Field label="Intro — first paragraph">
            <Textarea rows={4} value={content.about.intro[0] ?? ""} onChange={(v) => update((d) => void (d.about.intro[0] = v))} />
          </Field>
          <Field label="Intro — second paragraph">
            <Textarea rows={4} value={content.about.intro[1] ?? ""} onChange={(v) => update((d) => void (d.about.intro[1] = v))} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mission">
              <Textarea rows={2} value={content.about.mission} onChange={(v) => update((d) => void (d.about.mission = v))} />
            </Field>
            <Field label="Vision">
              <Textarea rows={2} value={content.about.vision} onChange={(v) => update((d) => void (d.about.vision = v))} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Skills eyebrow">
              <Input value={content.about.skillsEyebrow} onChange={(v) => update((d) => void (d.about.skillsEyebrow = v))} />
            </Field>
            <Field label="Skills heading">
              <Input value={content.about.skillsHeading} onChange={(v) => update((d) => void (d.about.skillsHeading = v))} />
            </Field>
          </div>
        </div>
      </Card>

      <Card
        title="My approach"
        desc="The numbered steps on the About page."
        action={
          <button
            type="button"
            onClick={() =>
              update((d) => void d.approach.push({ n: String(d.approach.length + 1).padStart(2, "0"), title: "New step", desc: "" }))
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-bold text-ink/60 hover:border-ink/30"
          >
            <Plus size={13} /> Add step
          </button>
        }
      >
        <div className="grid gap-3">
          {content.approach.map((step, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[4rem_1fr_auto] sm:items-end">
              <Field label="No.">
                <Input value={step.n} onChange={(v) => update((d) => void (d.approach[i].n = v))} />
              </Field>
              <div className="grid gap-2">
                <Field label="Title">
                  <Input value={step.title} onChange={(v) => update((d) => void (d.approach[i].title = v))} />
                </Field>
                <Field label="Description">
                  <Textarea rows={2} value={step.desc} onChange={(v) => update((d) => void (d.approach[i].desc = v))} />
                </Field>
              </div>
              <button
                type="button"
                onClick={() => update((d) => void d.approach.splice(i, 1))}
                className="mb-1 grid h-8 w-8 place-items-center rounded-lg text-ink/60 hover:bg-red-50 hover:text-red-600"
                aria-label="Remove step"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Tool stack"
        desc="Shown as grouped columns on the About page and scrolled in the home marquee."
        action={
          <button
            type="button"
            onClick={() => update((d) => void d.toolStack.push({ group: "New group", items: [] }))}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-bold text-ink/60 hover:border-ink/30"
          >
            <Plus size={13} /> Add group
          </button>
        }
      >
        <div className="grid gap-3">
          {content.toolStack.map((group, gi) => (
            <div key={gi} className="rounded-xl border border-line p-3">
              <div className="flex items-end gap-2">
                <Field label="Group name" className="flex-1">
                  <Input value={group.group} onChange={(v) => update((d) => void (d.toolStack[gi].group = v))} />
                </Field>
                <button
                  type="button"
                  onClick={() => update((d) => void d.toolStack.splice(gi, 1))}
                  className="mb-1 grid h-8 w-8 place-items-center rounded-lg text-ink/60 hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove group"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Field label="Tools (comma separated)" className="mt-2">
                <Input
                  value={group.items.join(", ")}
                  onChange={(v) =>
                    update((d) => {
                      d.toolStack[gi].items = v
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean);
                    })
                  }
                />
              </Field>
              <p className="mt-1.5 font-mono text-[0.64rem] text-ink/60">{group.items.length} tools</p>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Stat strip"
        desc="The four counters under the About copy."
        action={
          <button
            type="button"
            onClick={() => update((d) => void d.stats.push({ value: "0", label: "New stat" }))}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-bold text-ink/60 hover:border-ink/30"
          >
            <Plus size={13} /> Add stat
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {content.stats.map((s, i) => (
            <div key={i} className="flex items-end gap-2 rounded-xl border border-line p-3">
              <Field label="Value" className="w-24 shrink-0">
                <Input value={s.value} onChange={(v) => update((d) => void (d.stats[i].value = v))} />
              </Field>
              <Field label="Label" className="flex-1">
                <Input value={s.label} onChange={(v) => update((d) => void (d.stats[i].label = v))} />
              </Field>
              <button
                type="button"
                onClick={() => update((d) => void d.stats.splice(i, 1))}
                className="mb-1 grid h-8 w-8 place-items-center rounded-lg text-ink/60 hover:bg-red-50 hover:text-red-600"
                aria-label="Remove stat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Tool ticker" desc="The marquee of tools on the black band.">
        <div className="flex flex-wrap gap-2">
          {content.ticker.map((t, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-cream-deep px-3 py-1.5 text-[0.78rem] font-bold text-ink/62">
              {t}
              <button
                type="button"
                onClick={() => update((d) => void d.ticker.splice(i, 1))}
                aria-label={`Remove ${t}`}
                className="text-ink/60 hover:text-red-600"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <TickerAdd onAdd={(v) => update((d) => void d.ticker.push(v))} />
      </Card>
    </div>
  );
}

function TickerAdd({ onAdd }: { onAdd: (v: string) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="mt-4 flex gap-2">
      <input
        className="field"
        placeholder="Add a tool, e.g. Make.com"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && v.trim()) {
            e.preventDefault();
            onAdd(v.trim());
            setV("");
          }
        }}
      />
      <button
        type="button"
        onClick={() => {
          if (v.trim()) {
            onAdd(v.trim());
            setV("");
          }
        }}
        className="shrink-0 rounded-full bg-inverse px-4 text-[0.8rem] font-bold text-inverse-fg"
      >
        Add
      </button>
    </div>
  );
}

/* ================================= services ================================ */

function ServicesEditor() {
  const { content, update } = useSite();
  return (
    <div className="grid gap-5">
      <Card title="Section heading">
        <div className="grid gap-4">
          <Field label="Eyebrow">
            <Input value={content.services.eyebrow} onChange={(v) => update((d) => void (d.services.eyebrow = v))} />
          </Field>
          <Field label="Heading">
            <Input value={content.services.heading} onChange={(v) => update((d) => void (d.services.heading = v))} />
          </Field>
          <Field label="Intro">
            <Textarea value={content.services.intro} onChange={(v) => update((d) => void (d.services.intro = v))} rows={2} />
          </Field>
        </div>
      </Card>

      {content.services.items.map((s, i) => (
        <Accordion
          key={i}
          title={`${s.n} — ${s.title}`}
          desc={s.desc.slice(0, 90) + "…"}
          icon={<Wrench size={15} />}
          defaultOpen={i === 0}
        >
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
              <Field label="Number">
                <Input value={s.n} onChange={(v) => update((d) => void (d.services.items[i].n = v))} />
              </Field>
              <Field label="Title">
                <Input value={s.title} onChange={(v) => update((d) => void (d.services.items[i].title = v))} />
              </Field>
            </div>
            <Field label="Description">
              <Textarea value={s.desc} onChange={(v) => update((d) => void (d.services.items[i].desc = v))} rows={3} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Who it's for">
                <Textarea value={s.who} onChange={(v) => update((d) => void (d.services.items[i].who = v))} rows={2} />
              </Field>
              <Field label="Scope">
                <Textarea value={s.scope} onChange={(v) => update((d) => void (d.services.items[i].scope = v))} rows={2} />
              </Field>
            </div>
            <div className="flex items-center justify-between">
              <Field label="Icon" className="w-48">
                <select
                  className="field"
                  value={s.icon}
                  onChange={(e) => update((d) => void (d.services.items[i].icon = e.target.value))}
                >
                  {["workflow", "layout", "bot", "plug", "file", "chart", "lifebuoy"].map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </Field>
              <button
                type="button"
                onClick={() => update((d) => void d.services.items.splice(i, 1))}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.78rem] font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} /> Delete service
              </button>
            </div>
          </div>
        </Accordion>
      ))}

      <button
        type="button"
        onClick={() =>
          update((d) =>
            void d.services.items.push({
              n: String(d.services.items.length + 1).padStart(2, "0"),
              title: "New service",
              desc: "",
              who: "",
              scope: "",
              icon: "workflow",
            } satisfies Service),
          )
        }
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 py-4 text-[0.86rem] font-bold text-ink/62 hover:border-ink/40 hover:text-ink"
      >
        <Plus size={15} /> Add a service
      </button>

      <Card title="What you get" desc="The deliverable cards.">
        <div className="grid gap-3 sm:grid-cols-2">
          {content.deliverables.items.map((d: Deliverable, i: number) => (
            <div key={i} className="rounded-xl border border-line p-3">
              <div className="flex items-start justify-between gap-2">
                <Field label={`Card ${i + 1}`} className="flex-1">
                  <Input value={d.title} onChange={(v) => update((c) => void (c.deliverables.items[i].title = v))} />
                </Field>
                <button
                  type="button"
                  onClick={() => update((c) => void c.deliverables.items.splice(i, 1))}
                  className="mt-6 grid h-8 w-8 place-items-center rounded-lg text-ink/60 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete card"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Textarea value={d.desc} onChange={(v) => update((c) => void (c.deliverables.items[i].desc = v))} rows={2} />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            update((c) => void c.deliverables.items.push({ title: "New deliverable", desc: "", icon: "file" }))
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-bold text-ink/60 hover:border-ink/30"
        >
          <Plus size={13} /> Add card
        </button>
      </Card>
    </div>
  );
}

/* ================================= projects ================================ */

function ToolListInput({
  items,
  onChange,
}: {
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const savedText = items.join(", ");
  const [draft, setDraft] = useState(savedText);

  // Keep the draft local while typing so commas and trailing spaces aren't
  // removed by parsing on every keystroke. Sync only when saved data changes.
  useEffect(() => setDraft(savedText), [savedText]);

  const commit = useCallback(() => {
    const next = draft
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
    onChange(next);
    setDraft(next.join(", "));
  }, [draft, onChange]);

  return (
    <Input
      value={draft}
      onChange={setDraft}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        }
      }}
      placeholder="e.g. n8n, Airtable, Make"
    />
  );
}

function ProjectsEditor() {
  const { content, update } = useSite();
  const [open, setOpen] = useState<string | null>(content.projects[0]?.id ?? null);

  return (
    <div className="grid gap-5">
      <Card title="Section copy" desc="Headline above the project grid.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <Input value={content.work.eyebrow} onChange={(v) => update((d) => void (d.work.eyebrow = v))} />
          </Field>
          <Field label="Heading">
            <Input value={content.work.heading} onChange={(v) => update((d) => void (d.work.heading = v))} />
          </Field>
        </div>
        <Field label="Intro" className="mt-4">
          <Textarea value={content.work.intro} onChange={(v) => update((d) => void (d.work.intro = v))} rows={2} />
        </Field>
      </Card>

      {content.projects.map((p, i) => (
        <Accordion
          key={p.id}
          title={p.title}
          desc={`${p.category} · ${p.tools.length} tools · ${p.image ? "image added" : "no image yet"}`}
          icon={<FileText size={15} />}
          defaultOpen={open === p.id}
        >
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input value={p.title} onChange={(v) => update((d) => void (d.projects[i].title = v))} />
              </Field>
              <Field label="Category">
                <Input value={p.category} onChange={(v) => update((d) => void (d.projects[i].category = v))} />
              </Field>
            </div>
            <Field label="URL slug" hint="Used in the case study link.">
              <Input value={p.slug} onChange={(v) => update((d) => void (d.projects[i].slug = v.toLowerCase().replace(/[^a-z0-9-]+/g, "-")))} />
            </Field>
            <ImagePicker
              label="Project image (workflow screenshot)"
              value={p.image}
              onChange={(v) => update((d) => void (d.projects[i].image = v))}
              aspect="aspect-[16/10]"
              placeholder="Upload a screenshot"
              hint="A clean n8n canvas or product screenshot works best. 1600×1000."
            />
            <Field label="Result line">
              <Input value={p.result} onChange={(v) => update((d) => void (d.projects[i].result = v))} />
            </Field>
            <div className="grid gap-4">
              <Field label="Overview">
                <Textarea value={p.overview} onChange={(v) => update((d) => void (d.projects[i].overview = v))} rows={3} />
              </Field>
              <Field label="The problem">
                <Textarea value={p.problem} onChange={(v) => update((d) => void (d.projects[i].problem = v))} rows={3} />
              </Field>
              <Field label="The solution">
                <Textarea value={p.solution} onChange={(v) => update((d) => void (d.projects[i].solution = v))} rows={3} />
              </Field>
            </div>
            <Field label="Outcome & impact" hint="One point per line.">
              <Textarea
                value={p.impact.join("\n")}
                onChange={(v) => update((d) => void (d.projects[i].impact = v.split("\n").filter(Boolean)))}
                rows={5}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tools (card chips)" hint="Separate with commas; press Enter or click away to save.">
                <ToolListInput
                  items={p.tools}
                  onChange={(tools) => update((d) => void (d.projects[i].tools = tools))}
                />
              </Field>
              <Field label="Full tool list (case study)" hint="Separate with commas; press Enter or click away to save.">
                <ToolListInput
                  items={p.toolsFull}
                  onChange={(tools) => update((d) => void (d.projects[i].toolsFull = tools))}
                />
              </Field>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-4">
              <label className="flex items-center gap-2 text-[0.82rem] font-bold text-ink/60">
                <input
                  type="checkbox"
                  checked={p.featured}
                  onChange={(e) => update((d) => void (d.projects[i].featured = e.target.checked))}
                />
                Featured
              </label>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) update((d) => void d.projects.splice(i, 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.78rem] font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} /> Delete project
              </button>
            </div>
          </div>
        </Accordion>
      ))}

      <button
        type="button"
        onClick={() =>
          update((d) =>
            void d.projects.push({
              id: crypto.randomUUID(),
              slug: `project-${d.projects.length + 1}`,
              title: "New project",
              category: "AI Automation",
              problem: "",
              result: "",
              tools: [],
              toolsFull: [],
              image: "",
              overview: "",
              solution: "",
              impact: [],
              featured: false,
            } satisfies Project),
          )
        }
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 py-4 text-[0.86rem] font-bold text-ink/62 hover:border-ink/40 hover:text-ink"
      >
        <Plus size={15} /> Add a project
      </button>
    </div>
  );
}

/* =============================== testimonials ============================== */

function TestimonialsEditor() {
  const { content, update } = useSite();
  return (
    <div className="grid gap-5">
      <Card title="Section heading">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <Input value={content.testimonials.eyebrow} onChange={(v) => update((d) => void (d.testimonials.eyebrow = v))} />
          </Field>
          <Field label="Heading">
            <Input value={content.testimonials.heading} onChange={(v) => update((d) => void (d.testimonials.heading = v))} />
          </Field>
        </div>
      </Card>

      {content.testimonials.items.map((t: Testimonial, i: number) => (
        <Card key={t.id} title={`Testimonial ${i + 1}`}>
          <div className="grid gap-4">
            <Field label="Quote">
              <Textarea value={t.quote} onChange={(v) => update((d) => void (d.testimonials.items[i].quote = v))} rows={3} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Client name">
                <Input value={t.name} onChange={(v) => update((d) => void (d.testimonials.items[i].name = v))} />
              </Field>
              <Field label="Role / company">
                <Input value={t.role} onChange={(v) => update((d) => void (d.testimonials.items[i].role = v))} />
              </Field>
            </div>
            <ImagePicker
              label="Avatar (optional)"
              value={t.avatar}
              onChange={(v) => update((d) => void (d.testimonials.items[i].avatar = v))}
              aspect="aspect-square"
              placeholder="Upload avatar"
            />
            <button
              type="button"
              onClick={() => update((d) => void d.testimonials.items.splice(i, 1))}
              className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-2 text-[0.78rem] font-bold text-red-600 hover:bg-red-50"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </Card>
      ))}

      <button
        type="button"
        onClick={() =>
          update((d) =>
            void d.testimonials.items.push({
              id: crypto.randomUUID(),
              quote: "",
              name: "Client name",
              role: "Role, Company",
              avatar: "",
            }),
          )
        }
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 py-4 text-[0.86rem] font-bold text-ink/62 hover:border-ink/40 hover:text-ink"
      >
        <Plus size={15} /> Add a testimonial
      </button>
    </div>
  );
}

/* ================================= contact ================================= */

function ContactEditor() {
  const { content, update } = useSite();
  return (
    <div className="grid gap-5">
      <Card title="Contact page copy">
        <div className="grid gap-4">
          <Field label="Heading">
            <Input value={content.contact.heading} onChange={(v) => update((d) => void (d.contact.heading = v))} />
          </Field>
          <Field label="Intro">
            <Textarea value={content.contact.intro} onChange={(v) => update((d) => void (d.contact.intro = v))} rows={3} />
          </Field>
        </div>
      </Card>

      <Card
        title="Links"
        desc="Every place someone can reach you."
        action={
          <button
            type="button"
            onClick={() =>
              update((d) =>
                void d.contact.links.push({ label: "New link", href: "https://", sub: "", kind: "link" }),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.76rem] font-bold text-ink/60 hover:border-ink/30"
          >
            <Plus size={13} /> Add link
          </button>
        }
      >
        <div className="grid gap-3">
          {content.contact.links.map((l, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
              <Field label="Label">
                <Input value={l.label} onChange={(v) => update((d) => void (d.contact.links[i].label = v))} />
              </Field>
              <Field label="URL">
                <Input value={l.href} onChange={(v) => update((d) => void (d.contact.links[i].href = v))} />
              </Field>
              <button
                type="button"
                onClick={() => update((d) => void d.contact.links.splice(i, 1))}
                className="mt-6 grid h-9 w-9 place-items-center rounded-lg text-ink/60 hover:bg-red-50 hover:text-red-600"
                aria-label="Remove link"
              >
                <Trash2 size={14} />
              </button>
              <Field label="Sub-label" className="sm:col-span-2">
                <Input value={l.sub} onChange={(v) => update((d) => void (d.contact.links[i].sub = v))} />
              </Field>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Booking & form delivery" desc="Wire the calendar and route enquiries to your inbox.">
        <div className="grid gap-4">
          <Field label="Calendly URL" hint="e.g. https://calendly.com/your-name/30min">
            <Input value={content.contact.calendly} onChange={(v) => update((d) => void (d.contact.calendly = v))} />
          </Field>
          <Field label="Form endpoint" hint="Optional. A Formspree / Basin URL posts enquiries straight to your email.">
            <Input value={content.contact.formEndpoint} onChange={(v) => update((d) => void (d.contact.formEndpoint = v))} />
          </Field>
        </div>
      </Card>

      <Card title="Final call-to-action">
        <div className="grid gap-4">
          <Field label="Heading">
            <Textarea value={content.finalCta.heading} onChange={(v) => update((d) => void (d.finalCta.heading = v))} rows={2} />
          </Field>
          <Field label="Body">
            <Textarea value={content.finalCta.body} onChange={(v) => update((d) => void (d.finalCta.body = v))} rows={3} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary button">
              <Input value={content.finalCta.primary} onChange={(v) => update((d) => void (d.finalCta.primary = v))} />
            </Field>
            <Field label="Secondary button">
              <Input value={content.finalCta.secondary} onChange={(v) => update((d) => void (d.finalCta.secondary = v))} />
            </Field>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* =================================== seo ================================== */

function SeoEditor() {
  const { content, update } = useSite();
  const preview = content.seo.title || "Your page title";
  return (
    <div className="grid gap-5">
      <Card title="Search & social" desc="What people see on Google and when your link is shared.">
        <div className="grid gap-4">
          <Field label="Site URL">
            <Input value={content.seo.siteUrl} onChange={(v) => update((d) => void (d.seo.siteUrl = v))} />
          </Field>
          <Field label="Page title" hint={`${preview.length}/60 characters`}>
            <Input value={content.seo.title} onChange={(v) => update((d) => void (d.seo.title = v))} />
          </Field>
          <Field label="Meta description" hint={`${content.seo.description.length}/160 characters`}>
            <Textarea value={content.seo.description} onChange={(v) => update((d) => void (d.seo.description = v))} rows={3} />
          </Field>
          <Field label="Keywords">
            <Textarea value={content.seo.keywords} onChange={(v) => update((d) => void (d.seo.keywords = v))} rows={2} />
          </Field>
          <ImagePicker
            label="Sharing image (1200 × 630)"
            value={content.seo.ogImage}
            onChange={(v) => update((d) => void (d.seo.ogImage = v))}
            aspect="aspect-[1200/630]"
            placeholder="Upload a share image"
          />
        </div>
      </Card>

      <Card title="Preview">
        <div className="rounded-xl border border-line p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-cream-deep text-[0.6rem] font-black text-ink/62">
              {content.identity.monogram}
            </span>
            <div className="leading-tight">
              <p className="text-[0.72rem] font-bold text-ink">{content.seo.siteUrl.replace(/^https?:\/\//, "")}</p>
              <p className="text-[0.62rem] text-muted">https://{content.seo.siteUrl.replace(/^https?:\/\//, "")}</p>
            </div>
          </div>
          <p className="mt-2 text-[1.02rem] font-medium text-[#1a0dab]">{preview}</p>
          <p className="mt-1 line-clamp-2 text-[0.8rem] text-muted">{content.seo.description}</p>
        </div>
      </Card>
    </div>
  );
}

/* ================================== theme ================================= */

function ThemeEditor() {
  const { content, update } = useSite();
  const { theme: appearance, setTheme } = useTheme();
  const selectedPalette = getPalette(content.theme.palette);

  const setAccent = (value: string) => {
    update((draft) => {
      draft.theme.accent = value;
      if (isHexColor(value)) {
        draft.theme.accentSoft = mixHex(value, selectedPalette.light.bg, 0.9);
      }
    });
  };

  return (
    <div className="grid gap-5">
      <Card
        title="Site palette"
        desc="Each preset updates the page, cards, text, borders, buttons and accents across every route—in both light and dark mode."
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {PALETTE_PRESETS.map((palette) => {
            const active = content.theme.palette === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  update((draft) => {
                    draft.theme.palette = palette.id;
                    draft.theme.accent = palette.accent;
                    draft.theme.accentSoft = palette.accentSoft;
                  })
                }
                className={`rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
                    : "border-line bg-paper hover:border-ink/30"
                }`}
              >
                <span className="flex h-10 overflow-hidden rounded-xl border border-line/70">
                  {palette.preview.map((color, index) => (
                    <span
                      key={color}
                      className={index === 1 ? "w-1/4" : "flex-1"}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
                <span className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-[0.84rem] font-bold text-ink">{palette.name}</span>
                  {active && <span className="text-[0.68rem] font-bold text-[var(--accent)]">Selected</span>}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Custom accent" hint="Used for links, highlights, doodles and the primary button. Contrast is adjusted for each mode.">
            <div className="flex gap-2">
              <input
                type="color"
                value={isHexColor(content.theme.accent) ? content.theme.accent : selectedPalette.accent}
                onChange={(event) => setAccent(event.target.value)}
                className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-paper p-1"
                aria-label="Accent colour"
              />
              <Input
                value={content.theme.accent}
                onChange={(value) => setAccent(value)}
              />
            </div>
          </Field>
          <Field label="Soft accent" hint="Tint used by pills, selected navigation and small icon panels.">
            <div className="flex gap-2">
              <input
                type="color"
                value={isHexColor(content.theme.accentSoft) ? content.theme.accentSoft : selectedPalette.accentSoft}
                onChange={(event) => update((draft) => void (draft.theme.accentSoft = event.target.value))}
                className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-paper p-1"
                aria-label="Soft accent colour"
              />
              <Input
                value={content.theme.accentSoft}
                onChange={(value) => update((draft) => void (draft.theme.accentSoft = value))}
              />
            </div>
          </Field>
        </div>
      </Card>

      <Card title="Appearance preview" desc="Preview the selected palette in either mode. Light/dark mode is remembered on this device; the palette itself is part of your site content.">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={appearance === "light"}
            onClick={() => setTheme("light")}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.8rem] font-bold transition-colors ${
              appearance === "light" ? "border-inverse bg-inverse text-inverse-fg" : "border-line bg-paper text-ink hover:border-ink/30"
            }`}
          >
            <Sun size={15} /> Light
          </button>
          <button
            type="button"
            aria-pressed={appearance === "dark"}
            onClick={() => setTheme("dark")}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.8rem] font-bold transition-colors ${
              appearance === "dark" ? "border-inverse bg-inverse text-inverse-fg" : "border-line bg-paper text-ink hover:border-ink/30"
            }`}
          >
            <Moon size={15} /> Dark
          </button>
        </div>
      </Card>

      <Card title="Surface finish">
        <div className="grid gap-4">
          <Field label="Card corners">
            <select
              className="field"
              value={content.theme.radius}
              onChange={(event) => update((draft) => void (draft.theme.radius = event.target.value))}
            >
              <option value="0.75rem">Sharp — 12px</option>
              <option value="1.25rem">Soft — 20px</option>
              <option value="1.75rem">Rounded — 28px</option>
              <option value="2.5rem">Pillowy — 40px</option>
            </select>
          </Field>
        </div>
        <div className="mt-4">
          <Toggle
            label="Subtle grain texture"
            hint="Adds a quiet paper grain over the site; turn it off for a cleaner finish."
            checked={content.theme.grain}
            onChange={(value) => update((draft) => void (draft.theme.grain = value))}
          />
        </div>
      </Card>

      <Card title="Live palette check" desc="These samples use the same shared tokens as the site, so they update immediately when you switch presets or modes.">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-[var(--color-bg)] p-4">
          <button className="rounded-full bg-[var(--accent-fill)] px-5 py-2.5 text-[0.86rem] font-extrabold text-white">
            Primary button
          </button>
          <button className="rounded-full bg-inverse px-5 py-2.5 text-[0.86rem] font-extrabold text-inverse-fg">Inverse button</button>
          <span className="rounded-full border border-line bg-[var(--accent-soft)] px-3 py-1.5 text-[0.76rem] font-bold text-[var(--accent)]">
            Accent tag
          </span>
          <span className="rounded-[var(--radius-card)] border border-line bg-paper px-3 py-2 text-[0.86rem] font-semibold text-ink">
            Snapshot surface
          </span>
        </div>
      </Card>
    </div>
  );
}

/* ================================= settings =============================== */

function SettingsEditor({
  onReset,
  onToast,
}: {
  onReset: () => void;
  onToast: (t: { msg: string; ok: boolean }) => void;
}) {
  const { content, update, publish } = useSite();
  const [testing, setTesting] = useState(false);

  return (
    <div className="grid gap-5">
      <Card title="Publishing" desc="Connect Supabase and your edits go live for every visitor, not just this browser.">
        <div className="grid gap-4">
          <Field label="Supabase project URL" hint="Project Settings → API → Project URL">
            <Input
              value={content.integrations.supabaseUrl}
              onChange={(v) => update((d) => void (d.integrations.supabaseUrl = v.trim()))}
            />
          </Field>
          <Field label="Supabase anon key" hint="Safe to expose in the browser; row-level security protects writes.">
            <Input
              value={content.integrations.supabaseKey}
              onChange={(v) => update((d) => void (d.integrations.supabaseKey = v.trim()))}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={testing}
              onClick={async () => {
                setTesting(true);
                const { testConnection } = await import("../lib/remote");
                const res = await testConnection();
                setTesting(false);
                onToast({ msg: res.message, ok: res.ok });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[0.8rem] font-bold text-ink/62 hover:border-ink/30 disabled:opacity-60"
            >
              <Link2 size={14} /> {testing ? "Testing…" : "Test connection"}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await publish();
                onToast({ msg: res.message, ok: res.ok });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-fill)] px-4 py-2 text-[0.8rem] font-extrabold text-white"
            >
              <Rocket size={14} /> Publish now
            </button>
          </div>
          <Field label="Vercel deploy hook (optional)" hint="Triggers a rebuild after publishing if you prerender pages.">
            <Input value={content.integrations.vercelHook} onChange={(v) => update((d) => void (d.integrations.vercelHook = v))} />
          </Field>
          <Field label="Google Analytics ID (optional)">
            <Input value={content.integrations.gaId} onChange={(v) => update((d) => void (d.integrations.gaId = v))} />
          </Field>
        </div>
      </Card>

      <Accordion title="Supabase setup — 3 minutes" desc="Paste this SQL once, then add the keys above." icon={<Settings size={15} />}>
        <pre className="overflow-x-auto rounded-xl bg-inverse p-4 font-mono text-[0.7rem] leading-relaxed text-inverse-fg/80">
{`create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

create policy "public read site content"
  on public.site_content for select using (true);

create policy "admin write site content"
  on public.site_content for insert to authenticated with check (true);

create policy "admin update site content"
  on public.site_content for update to authenticated using (true);

insert into public.site_content (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;`}
        </pre>
        <p className="hint">
          Then in Supabase → Authentication, create yourself a user. Until keys are added, edits are stored in this
          browser only.
        </p>
      </Accordion>

      <Card title="Danger zone">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.86rem] font-bold text-ink">Reset all content</p>
            <p className="text-[0.78rem] text-muted">Puts every word back to the original portfolio copy.</p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-[0.8rem] font-bold text-red-700 hover:bg-red-100"
          >
            Reset content
          </button>
        </div>
      </Card>
    </div>
  );
}


/* ------------------------------------------------------------------ inbox */

function InboxPanel({ onJump }: { onJump: (t: Tab) => void }) {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const backend = hasBackend();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listEnquiries();
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (backend) void load();
    else setLoading(false);
  }, [backend, load]);

  const shown = filter === "unread" ? rows.filter((r) => !r.read) : rows;
  const unread = rows.filter((r) => !r.read).length;

  const toggleRead = async (row: Enquiry) => {
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, read: !r.read } : r)));
    await markEnquiryRead(row.id, !row.read);
  };

  const remove = async (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    await deleteEnquiry(id);
  };

  if (!backend) {
    return (
      <Card className="p-8">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cream-deep text-ink/60">
            <Database size={18} />
          </span>
          <div>
            <h2 className="display text-[1.15rem] text-ink">Connect Supabase to receive enquiries</h2>
            <p className="mt-2 max-w-lg text-[0.9rem] leading-relaxed text-muted">
              The contact form is already wired to the <code className="font-mono text-[0.82rem]">site_messages</code> table.
              Add your project URL and anon key under Publishing, and submissions will land here.
            </p>
            <button
              type="button"
              onClick={() => onJump("settings")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-inverse px-4 py-2.5 text-[0.82rem] font-bold text-inverse-fg"
            >
              Open publishing settings <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="display text-[1.15rem] text-ink">Enquiries</h2>
            <p className="mt-1 text-[0.82rem] text-muted">
              {rows.length} total{unread > 0 ? ` · ${unread} unread` : ""} · live from Supabase
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-line bg-cream p-0.5">
              {(["all", "unread"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1.5 text-[0.75rem] font-bold capitalize transition-colors ${
                    filter === f ? "bg-inverse text-inverse-fg" : "text-ink/62"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void load()}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink/60 transition-colors hover:border-ink/30"
              aria-label="Refresh"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50 p-4 text-[0.85rem] text-red-700">{error}</Card>
      )}

      {loading ? (
        <Card className="p-10 text-center text-[0.88rem] text-muted">Loading enquiries…</Card>
      ) : shown.length === 0 ? (
        <Card className="p-10 text-center">
          <Mail size={22} className="mx-auto text-ink/65" />
          <p className="mt-3 text-[0.9rem] font-bold text-ink">{filter === "unread" ? "Nothing unread" : "No enquiries yet"}</p>
          <p className="mt-1 text-[0.82rem] text-muted">
            {filter === "unread" ? "You are all caught up." : "Submissions from the contact page will appear here."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-2.5">
          {shown.map((row) => (
            <Card key={row.id} className={`p-4 transition-colors ${row.read ? "" : "border-[var(--accent)]/35 bg-[var(--accent-soft)]/25"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {row.read ? <MailOpen size={14} className="text-ink/60" /> : <Mail size={14} className="accent-text" />}
                  <span className="text-[0.9rem] font-bold text-ink">{row.name}</span>
                  <a href={`mailto:${row.email}`} className="text-[0.8rem] text-muted hover:text-ink hover:underline">
                    {row.email}
                  </a>
                </div>
                <span className="font-mono text-[0.66rem] text-ink/62">
                  {new Date(row.created_at).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {(row.service || row.budget) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {row.service && (
                    <span className="rounded-full bg-cream-deep px-2 py-0.5 text-[0.68rem] font-bold text-ink/60">{row.service}</span>
                  )}
                  {row.budget && (
                    <span className="rounded-full bg-cream-deep px-2 py-0.5 text-[0.68rem] font-bold text-ink/60">{row.budget}</span>
                  )}
                </div>
              )}

              <p className="mt-2.5 whitespace-pre-wrap text-[0.86rem] leading-relaxed text-ink/75">{row.message}</p>

              <div className="mt-3 flex items-center gap-2 border-t border-line pt-2.5">
                <a
                  href={`mailto:${row.email}?subject=Re: your project enquiry`}
                  className="rounded-full bg-inverse px-3 py-1.5 text-[0.72rem] font-bold text-inverse-fg"
                >
                  Reply
                </a>
                <button
                  type="button"
                  onClick={() => void toggleRead(row)}
                  className="rounded-full border border-line px-3 py-1.5 text-[0.72rem] font-bold text-ink/60 hover:border-ink/30"
                >
                  Mark {row.read ? "unread" : "read"}
                </button>
                <button
                  type="button"
                  onClick={() => void remove(row.id)}
                  className="ml-auto grid h-7 w-7 place-items-center rounded-full text-ink/60 transition-colors hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete enquiry"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


/* --------------------------------------------------------------- security */

function SecurityPanel() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [state, setState] = useState<{ msg: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (pw.length < 8) return setState({ msg: "Use at least 8 characters.", ok: false });
    if (pw !== pw2) return setState({ msg: "The two passwords do not match.", ok: false });
    setBusy(true);
    const res = await changePassword(pw);
    setBusy(false);
    setState({ msg: res.message, ok: res.ok });
    if (res.ok) {
      setPw("");
      setPw2("");
    }
  };

  return (
    <div className="grid gap-4">
      <Card title="Admin password" desc="Set your own password. You will use it the next time you sign in.">
        <div className="grid max-w-md gap-3">
          <Field label="New password" hint="At least 8 characters.">
            <input type="password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" />
          </Field>
          <Field label="Repeat password">
            <input type="password" className="field" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="••••••••" />
          </Field>
          {state && (
            <p className={`text-[0.78rem] font-bold ${state.ok ? "text-emerald-600" : "text-red-600"}`}>{state.msg}</p>
          )}
          <button
            type="button"
            onClick={() => void save()}
            disabled={busy}
            className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-inverse px-5 py-3 text-[0.86rem] font-extrabold text-inverse-fg disabled:opacity-60"
          >
            <Lock size={14} /> {busy ? "Saving…" : "Update password"}
          </button>
        </div>
      </Card>

      <Card title="Who can edit this site" desc="Access is locked to one owner account.">
        <div className="grid gap-2 text-[0.85rem] text-ink/62">
          <p className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
            Only <span className="font-bold text-ink">josephayomide013@gmail.com</span> can read enquiries, change copy or upload images.
          </p>
          <p className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
            New sign-ups are disabled on the Supabase project.
          </p>
          <p className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
            Visitors can submit the contact form but cannot read anyone else's message.
          </p>
        </div>
      </Card>
    </div>
  );
}
