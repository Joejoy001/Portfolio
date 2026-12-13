/**
 * Builds a mailto: that arrives already written — subject names the service,
 * body carries whatever the visitor has typed plus a short brief template.
 * Falls back to a plain address when Gmail's compose URL is not wanted.
 */
type Brief = { service?: string; details?: string; budget?: string; name?: string; email?: string };

export function mailtoFor(to: string, opts: Brief = {}) {
  const subject = opts.service ? `Project enquiry — ${opts.service}` : "Project enquiry";

  const lines = [
    opts.name ? `Name: ${opts.name}` : "",
    opts.email ? `Email: ${opts.email}` : "",
    opts.service ? `Looking for: ${opts.service}` : "",
    opts.budget ? `Budget: ${opts.budget}` : "",
    "",
    opts.details?.trim() ||
      "What is happening manually today, and what should happen on its own?",
    "",
    "—",
    "Sent from your portfolio",
  ].filter((l) => l !== undefined);

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

/** Gmail's web compose URL — useful when the visitor has no mail client set up. */
export function gmailComposeFor(to: string, opts: Brief = {}) {
  const subject = opts.service ? `Project enquiry — ${opts.service}` : "Project enquiry";
  const body = [
    opts.name ? `Name: ${opts.name}` : "",
    opts.email ? `Email: ${opts.email}` : "",
    opts.service ? `Looking for: ${opts.service}` : "",
    opts.budget ? `Budget: ${opts.budget}` : "",
    "",
    opts.details?.trim() || "What is happening manually today, and what should happen on its own?",
  ]
    .filter(Boolean)
    .join("\n");
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
