# Joseph Ayomide — Portfolio (rebuild)

A complete rebuild of `josephayomide.base44.app` — same words, better design, plus a full admin panel.

- **Home hero** rebuilt around the reference: dark nav pill, "Hello" tag, big headline with the
  name in italic serif, a portrait arching out of the middle with a *Portfolio / Hire me* strip
  on the photo, a quote card on the left and a proof card on the right.
- **Admin panel** at `#/admin` — edit every word, upload images, add projects and testimonials,
  change the accent colour, connect Supabase and publish.
- **Content matches the live site.** Every headline, paragraph, project and case study came
  over verbatim, and the stats now mirror `josephayomide.base44.app` (32+, 38k, 314.9%, 32+).

## Run it

Works from the repository root — Vercel will detect Vite automatically.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
```

Deploy the `dist/` folder to Vercel (or any static host). `vercel.json` already handles routing.

## Pages

| Route | What lives there |
|---|---|
| `#/` | Hero, tool marquee, services, selected work, ROI calculator, testimonials, CTA |
| `#/about` | The full story — statement, Mission / Vision, the five-step approach, the complete tool stack |
| `#/portfolio` | Every case study, filterable |
| `#/portfolio/:slug` | A single case study |
| `#/contact` | Brief form, email, WhatsApp, booking |
| `#/admin` | Content, media, theme, inbox and publishing |

**About is its own page.** It is no longer a band inside the home scroll — the home
page is the pitch, the About page is the story. The organisation follows the live
site: intro statement + portrait → Mission / Vision → My Approach (five numbered
steps) → Skills & Tools in four groups (Automation, AI, Web, Data) → a closing proof
block with the stats and a CTA.

## Contact-form delivery (Resend)

A static site cannot email anyone on its own. The form posts to
`POST /api/send-enquiry` (a Vercel serverless function), which relays the
enquiry through Resend and archives a copy in `site_messages`.

```
#/contact form  →  /api/send-enquiry  →  Resend  →  your inbox
                          ↓
                    site_messages (backup)
```

Set three environment variables in Vercel (Project → Settings → Environment
Variables), for **Production**:

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | from https://resend.com/api-keys |
| `ENQUIRY_TO` | `Josephayomide013@gmail.com` (comma-separate for more) |
| `ENQUIRY_FROM` | `onboarding@resend.dev` until a domain is verified |

**Without these the form does not silently pretend to work.** It keeps the
visitor on the page with their text intact and shows "That didn't send", plus
direct email and Gmail links. The endpoint returns `503 not_configured` so the
failure is visible.

> Sandbox limitation: on `onboarding@resend.dev`, Resend only delivers to the
> address that owns the Resend account. Verify a domain in Resend to send
> anywhere else, then update `ENQUIRY_FROM`.

Every failure mode has its own code — `validation`, `rate_limited`,
`not_configured`, `provider_error`, `network` — so a silent drop is not
possible. There is also a honeypot field and a best-effort per-IP throttle
(5 submissions/minute) to blunt form spam.

## Database (Supabase)

The site is wired to a real Supabase project, not just local storage.

| Table / bucket | Purpose |
|---|---|
| `site_content` | One row (`id = 'main'`) holding the whole site as JSON. Public read, authenticated write. |
| `site_messages` | Contact-form enquiries. Anonymous insert, authenticated read — so an enquiry can never be lost. |
| `site-images` (Storage) | Public bucket for images uploaded from the admin; authenticated write. |

Credentials come from `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) — copy
`.env.example`. This project is already connected:

```
project ref  aunfmdzbrehlkazskxti   (eu-west-2, Postgres 17)
row          site_content / id = 'main'   — seeded with all copy, 4 tool groups, 5 projects
bucket       site-images (public)
```

On first boot the app writes the default content into an empty `site_content` row,
so a fresh project self-seeds and later edits are never overwritten. Row-level
security: public read on content, anonymous insert on messages, authenticated
write everywhere else.

Admin → **Inbox** reads enquiries live, with unread state, reply links and delete.

## The admin panel

Open `#/admin` and sign in:

| Mode | Login |
| --- | --- |
| This project (Supabase connected) | `josephayomide013@gmail.com` + owner password |
| No Supabase keys yet | password `stayfit2026` (local preview only) |

> With Supabase configured, the demo password is **never** accepted. A failed
> Supabase sign-in stops there, so the demo path cannot be used to get around it.

### Admin access

The panel is locked to **one owner account only**:

- `josephayomide013@gmail.com` — the only address that can read enquiries, edit copy or upload images
- New sign-ups are **disabled** on the Supabase project, so nobody can create a second account
- A `public.is_site_owner()` SQL function gates every write policy, so even a valid session for another user has no access
- Visitors can submit the contact form but cannot read anyone else's message

Change the password in **Admin → Security**. If it is ever forgotten, the
login screen has an "email me a reset link" button.

**If sign-in says "Invalid login credentials":**

1. Confirm the email is exactly `josephayomide013@gmail.com` — the field shows
   the address it actually sent, lowercased, under any error.
2. Use the reset link on the login screen to set a known password.
3. Check Supabase → Authentication → Users that the account still exists and
   is confirmed. Recreating a user by hand in SQL does not work: GoTrue must
   write the record itself (its `instance_id` has to match the auth service).
   Create accounts with **Add user** in the dashboard.

Sessions now persist across reloads (`ayomide.admin.session`), and an expired
token is cleared automatically on mount.
| Supabase keys added | your Supabase email + password (real auth) |

What you can do:

- **Home & Hero** — swap the portrait, change the arch shape, edit the headline split,
  the quote card, the proof card and both buttons.
- **About & Stats** — name, role, location, the four counters, the tool ticker.
- **Services** — all three services with who-it's-for and scope, plus the six deliverable cards.
- **Projects** — every field of all five case studies, each with its own image slot.
- **Testimonials** — add client quotes; the section hides its placeholder once you add one.
- **Contact & Links** — LinkedIn, email, WhatsApp, Upwork, Calendly and the form endpoint.
- **SEO & Sharing** — title, description, keywords and the social share image, with a live Google preview.
- **Theme** — six palettes, a custom accent colour, corner radius and grain texture.
- **Publishing** — Supabase connection, deploy hook, analytics id, reset.

Images you upload are compressed in the browser, stored locally while you work, then pushed to
Supabase Storage when you press **Publish**.

## Publishing setup (Supabase + Vercel, ~5 minutes)

1. Create a Supabase project.
2. **SQL editor** → paste and run the block shown in *Admin → Publishing → Supabase setup*.
   It creates the `site_content` table with public read and authenticated write.
3. **Storage** → create a **public** bucket named `site-images`.
4. **Authentication → Users** → add an admin user with your email and a password.
5. **Project settings → API** → copy the Project URL and the `anon public` key into
   *Admin → Publishing*, then press **Test connection**.
6. Sign out and back in — the admin now uses real Supabase login, and **Publish** writes to the
   database every visitor reads.
7. Optional: add a Vercel deploy hook URL so publishing also triggers a rebuild.

Until step 5 is done everything still works — edits are stored in your browser so you can build
the whole site before connecting anything.

## What still needs your input

| Needed | Where it goes | Why it matters |
| --- | --- | --- |
| **Your portrait** (cut-out, 3:4, ≥900px) | Admin → Home & Hero | Replaces the monogram placeholder in the arch |
| **Workflow screenshots** (1600×1000) | Admin → Projects | Each of the 5 case studies has its own slot |
| **Testimonials** (quote, name, role, photo) | Admin → Testimonials | Real client proof lifts conversion most |
| **Calendly link** | Admin → Contact | Turns the booking panel into a live scheduler |
| **Object storage / Supabase keys** | Admin → Publishing | Makes edits visible to every visitor, not just you |
| **Logo or preferred monogram** | Admin → Home & Hero | Used in the nav, footer and share card |

## Structure

```
src/
  components/    Nav, Hero, Portrait, Ticker, About, Services, Work, Roi,
                 Testimonials, FinalCta, Footer, ErrorBoundary, ui primitives
  pages/         Home, Portfolio, Project case study, Contact
  admin/         Admin shell, 12 editors, form controls, image picker, copy + media
  lib/           content model, store, tiny hash router, IndexedDB images,
                 Supabase publish, analytics, scroll spy
public/          favicon, robots.txt, sitemap.xml
```
