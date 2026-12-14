import { useContent } from "../lib/store";
import { Rise } from "../components/motion/prim";
import { Link } from "../lib/router";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";

/**
 * A private preview route (/form-preview) showing what the contact section
 * would look like if it were rebuilt as a Google Form.
 *
 * This is a faithful visual replica, not a live embed. A real Google Form
 * renders an <iframe> that cannot be styled at all, so the only honest way to
 * show the trade-off is to rebuild its appearance and let the owner judge it
 * sitting inside their own page. Nothing here submits.
 *
 * Everything on this page is deliberately Google's own palette (#f0ebf8 sheet,
 * white question cards, purple header, Roboto) rather than this site's.
 * That IS the point of the comparison: the imported look is the cost.
 */

const GOOGLE_PURPLE = "#7248b9";
const SHEET = "#f0ebf8";

const ROBOTO =
  'Roboto, "Helvetica Neue", Arial, sans-serif';

export function FormPreview() {
  const content = useContent();
  const identity = content.identity;
  const needs = ["Automation / workflow", "App or website", "Voice agent / chatbot", "CRM / leads", "Not sure yet"];
  const budgets = ["Not sure yet", "Under $1,000", "$1,000 – $3,000", "$3,000 – $7,000", "$7,000+"];

  return (
    <div className="pt-[5.5rem] pb-16">
      <div className="container-x">
        {/* ---------- the briefing ---------- */}
        <Rise>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-[0.82rem] font-bold text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            <ArrowLeft size={14} /> Back to the real contact page
          </Link>

          <p className="eyebrow mt-6 text-ink/67">Preview only — not linked in the site</p>
          <h1 className="display mt-3 max-w-3xl text-[clamp(2rem,4.6vw,3.1rem)] text-ink">
            What a Google Form would <span className="accent-word">look like</span> here.
          </h1>
          <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-muted">
            A real Google Form loads in an iframe that cannot be restyled, so this page rebuilds
            its appearance instead. Everything below is Google's own styling — that is exactly the
            thing to weigh up. Nothing here submits anywhere.
          </p>
        </Rise>

        {/* ---------- what you'd gain / give up ---------- */}
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-[0.8rem] font-bold uppercase tracking-[0.14em] text-[#0f8a63]">
              <Check size={14} strokeWidth={3} /> What you gain
            </p>
            <ul className="mt-3 space-y-2 text-[0.9rem] leading-relaxed text-muted">
              <li>Responses land in a <b className="text-ink">Google Sheet</b> you own, forever</li>
              <li>Google emails you reliably — no third party can switch it off</li>
              <li>Responses survive even if the site is deleted</li>
              <li>Export to CSV, or connect to Looker Studio later</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-[0.8rem] font-bold uppercase tracking-[0.14em] text-[#c9183b]">
              <ArrowUpRight size={14} strokeWidth={3} /> What you give up
            </p>
            <ul className="mt-3 space-y-2 text-[0.9rem] leading-relaxed text-muted">
              <li>The form <b className="text-ink">looks like Google</b>, inside your design</li>
              <li>No per-field error messages like the current form has</li>
              <li>Google's reCAPTCHA branding on the submit button</li>
              <li>Visitors leave your page's visual language mid-journey</li>
            </ul>
          </div>
        </div>

        {/* ---------- the replica ---------- */}
        <Rise delay={0.08}>
          <div className="mt-10 overflow-hidden rounded-2xl border border-line shadow-[0_30px_80px_-60px_rgba(16,19,26,.8)]">
            <div className="grid lg:grid-cols-[1fr_18rem]">
              {/* the form itself */}
              <div style={{ background: SHEET, fontFamily: ROBOTO }} className="px-3 py-8 sm:px-6">
                <div className="mx-auto max-w-[40rem]">
                  {/* header card */}
                  <div className="rounded-t-lg border-t-[10px] bg-white" style={{ borderTopColor: GOOGLE_PURPLE }}>
                    <div className="px-5 pb-5 pt-6">
                      <h2 className="text-[2rem] leading-tight text-[#202124]">Project enquiry</h2>
                      <p className="mt-2 text-[0.875rem] leading-relaxed text-[#202124]">
                        Tell me what you're building and I'll come back with a plan. Takes about a
                        minute.
                      </p>
                      <p className="mt-4 border-t border-[#dadce0] pt-3 text-[0.75rem] text-[#5f6368]">
                        <span style={{ color: "#d93025" }}>*</span> Indicates required question
                      </p>
                    </div>
                  </div>

                  {/* question cards */}
                  {[
                    { label: "Your name", type: "short", required: true },
                    { label: "Email address", type: "short", required: true },
                  ].map((q) => (
                    <div key={q.label} className="mt-3 rounded-lg border border-[#dadce0] bg-white px-5 py-4">
                      <label className="block text-[0.875rem] leading-snug text-[#202124]">
                        {q.label}{" "}
                        {q.required && <span style={{ color: "#d93025" }}>*</span>}
                      </label>
                      <input
                        disabled
                        placeholder="Your answer"
                        className="mt-3 w-full border-b border-[#dadce0] bg-transparent pb-1 text-[0.875rem] text-[#202124] placeholder:text-[#70757a]"
                      />
                    </div>
                  ))}

                  <div className="mt-3 rounded-lg border border-[#dadce0] bg-white px-5 py-4">
                    <p className="text-[0.875rem] leading-snug text-[#202124]">
                      What do you need? <span style={{ color: "#d93025" }}>*</span>
                    </p>
                    <div className="mt-3 space-y-2">
                      {needs.map((n, i) => (
                        <div key={n} className="flex items-center gap-3">
                          <span
                            className="grid h-[18px] w-[18px] place-items-center rounded-full border-2"
                            style={{ borderColor: i === 0 ? GOOGLE_PURPLE : "#5f6368" }}
                          >
                            {i === 0 && (
                              <span className="h-2 w-2 rounded-full" style={{ background: GOOGLE_PURPLE }} />
                            )}
                          </span>
                          <span className="text-[0.875rem] text-[#202124]">{n}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 rounded-lg border border-[#dadce0] bg-white px-5 py-4">
                    <p className="text-[0.875rem] leading-snug text-[#202124]">Budget</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {budgets.map((b) => (
                        <span
                          key={b}
                          className="rounded border border-[#dadce0] px-3 py-1 text-[0.8rem] text-[#5f6368]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 rounded-lg border border-[#dadce0] bg-white px-5 py-4">
                    <p className="text-[0.875rem] leading-snug text-[#202124]">
                      Project details <span style={{ color: "#d93025" }}>*</span>
                    </p>
                    <input
                      disabled
                      placeholder="Your answer"
                      className="mt-3 w-full border-b border-[#dadce0] bg-transparent pb-1 text-[0.875rem] placeholder:text-[#70757a]"
                    />
                  </div>

                  {/* submit row */}
                  <div className="mt-5 flex items-center justify-between">
                    <span
                      className="cursor-not-allowed rounded px-6 py-2 text-[0.875rem] font-medium text-white opacity-90"
                      style={{ background: GOOGLE_PURPLE }}
                    >
                      Submit
                    </span>
                    <span className="text-[0.72rem] text-[#5f6368]">
                      Never submit passwords through Google Forms.
                    </span>
                  </div>

                  <p className="mt-6 flex items-center gap-2 text-[0.7rem] text-[#5f6368]">
                    <span className="font-medium" style={{ color: GOOGLE_PURPLE }}>
                      Google Forms
                    </span>
                    <span className="h-3 w-px bg-[#dadce0]" />
                    This content is neither created nor endorsed by Google.
                  </p>
                </div>
              </div>

              {/* the honest aside */}
              <div className="border-t border-line bg-white p-6 lg:border-l lg:border-t-0">
                <p className="eyebrow text-ink/67">While you decide</p>
                <p className="mt-3 text-[0.86rem] leading-relaxed text-muted">
                  The current form already works, and both of your test submissions reached your
                  inbox. Nothing needs changing today.
                </p>
                <p className="mt-3 text-[0.86rem] leading-relaxed text-muted">
                  If you'd rather have the Sheet, there is a middle path that keeps this design:
                  a short Apps Script that writes each enquiry to a Google Sheet and emails you.
                  You paste it in once, and Google does the rest.
                </p>
                <Link
                  to="/contact"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[0.82rem] font-bold text-cream"
                >
                  See the live form
                </Link>
              </div>
            </div>
          </div>
        </Rise>

        <p className="mt-6 text-[0.8rem] text-muted">
          Shown on the real page, only the form column would appear — the aside is here so you can
          read the trade-off while looking at it.
        </p>

        {/* the identity is read from content so the replica stays accurate */}
        <span className="hidden">{identity.email}</span>
      </div>
    </div>
  );
}
