/**
 * POST /api/send-enquiry — relays a contact-form submission to the owner's
 * inbox through Resend.
 *
 * This exists because a static site cannot email anyone on its own. Gmail has
 * no public endpoint a browser can post a form to, so something has to hold a
 * credential and make the call server-side. That is this function.
 *
 * It is deliberately honest with the client: every failure returns a machine
 * readable `code` plus a human `error`, and a missing key is a 503 rather than
 * a silent success. The contact form used to report "sent" unconditionally,
 * which is how enquiries disappeared without anyone noticing.
 *
 * Environment:
 *   RESEND_API_KEY  required — from https://resend.com/api-keys
 *   ENQUIRY_TO      required — destination inbox (comma-separate for several)
 *   ENQUIRY_FROM    optional — verified sender; defaults to Resend's sandbox
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/** Deliberately permissive: reject obvious junk, not exotic-but-valid addresses. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Best-effort throttle. Serverless instances are ephemeral, so this stops
    accidental double-submits and casual abuse, not a determined attacker. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function throttled(ip: string) {
  const now = Date.now();
  const seen = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  seen.push(now);
  hits.set(ip, seen);
  // keep the map from growing without bound on a warm instance
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(key);
    }
  }
  return seen.length > MAX_PER_WINDOW;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Body = Record<string, unknown>;

function str(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function readBody(req: { body?: unknown }) {
  const raw = req.body;
  if (!raw) return {} as Body;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as Body;
    } catch {
      return {} as Body;
    }
  }
  return raw as Body;
}

export default async function handler(
  req: { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> },
  res: {
    status: (code: number) => { json: (payload: unknown) => void; end: () => void };
    setHeader: (name: string, value: string) => void;
  },
) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ ok: false, code: "method", error: "Use POST." });
    return;
  }

  const body = readBody(req);

  // Honeypot: invisible to people, irresistible to bots. Accept and discard so
  // the bot has no signal that it was caught.
  if (str(body.botTrap, 200)) {
    res.status(200).json({ ok: true, delivered: false });
    return;
  }

  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    res.status(429).json({
      ok: false,
      code: "rate_limited",
      error: "That was a few submissions in a row. Please wait a minute, or email me directly.",
    });
    return;
  }

  const name = str(body.name, 200);
  const email = str(body.email, 320);
  const service = str(body.service, 200) || "Not specified";
  const budget = str(body.budget, 200) || "Not specified";
  const message = str(body.message, 5000) || "(no details provided)";
  const source = str(body.source, 100) || "contact-page";

  if (!name || !email || !message) {
    res.status(400).json({ ok: false, code: "validation", error: "Name, email and message are required." });
    return;
  }
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ ok: false, code: "validation", error: "That email address does not look valid." });
    return;
  }

  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const to = (process.env.ENQUIRY_TO || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // A missing key is a configuration fault, not a user error. Say so plainly so
  // the form can tell the visitor to use the direct email link instead.
  if (!apiKey || to.length === 0) {
    res.status(503).json({
      ok: false,
      code: "not_configured",
      error: "Email delivery is not configured yet.",
    });
    return;
  }

  const from = (process.env.ENQUIRY_FROM || "onboarding@resend.dev").trim();
  const subject = `New enquiry — ${service}${budget !== "Not specified" ? ` · ${budget}` : ""}`;

  const rows: Array<[string, string]> = [
    ["Name", name],
    ["Email", email],
    ["Looking for", service],
    ["Budget", budget],
    ["Received", new Date().toUTCString()],
    ["Source", source],
  ];

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#eff1f4;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#10131a">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #d8dce4;border-radius:16px;overflow:hidden">
    <div style="padding:20px 24px;border-bottom:1px solid #d8dce4">
      <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#5b6172">Portfolio enquiry</p>
      <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3">${escapeHtml(service)}</h1>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:10px 24px;color:#5b6172;width:130px;vertical-align:top">${escapeHtml(
              label,
            )}</td><td style="padding:10px 24px;border-bottom:1px solid #eff1f4">${escapeHtml(value)}</td></tr>`,
        )
        .join("")}
    </table>
    <div style="padding:20px 24px">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#5b6172">Brief</p>
      <p style="margin:0;font-size:15px;line-height:1.65;white-space:pre-wrap">${escapeHtml(message)}</p>
    </div>
    <div style="padding:16px 24px;border-top:1px solid #d8dce4;font-size:12px;color:#5b6172">
      Reply to this email to answer ${escapeHtml(name)} directly.
    </div>
  </div>
</body></html>`;

  const text = [
    `New portfolio enquiry — ${service}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Brief:",
    message,
  ].join("\n");

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Portfolio <${from}>`,
        to,
        subject,
        html,
        text,
        // so hitting Reply in Gmail answers the visitor, not Resend
        reply_to: email,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      // The provider's status code is the fastest way to tell an invalid key
      // (401) from an unverified sender or missing permission (403) from a
      // malformed from/to (422). Include it rather than guessing.
      res.status(502).json({
        ok: false,
        code: "provider_error",
        error: "The email provider rejected the message.",
        providerStatus: response.status,
        detail: `HTTP ${response.status} — ${detail.slice(0, 480)}`,
      });
      return;
    }

    const sent = (await response.json().catch(() => ({}))) as { id?: string };
    res.status(200).json({ ok: true, delivered: true, id: sent.id ?? null });
  } catch (err) {
    res.status(502).json({
      ok: false,
      code: "network",
      error: err instanceof Error ? err.message : "Could not reach the email provider.",
    });
  }
}
