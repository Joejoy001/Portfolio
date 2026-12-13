import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { defaultContent, mergeState } from "./content";
import { getImage, isAssetRef } from "./imageStore";
import type { SiteState } from "./types";

/* ---------------------------------------------------------------------------
   Supabase is the publishing layer: the admin writes one row, every visitor
   reads it. Without keys the site simply uses browser storage, so the build
   always works. Setup steps live in Admin → Settings.
--------------------------------------------------------------------------- */

const TABLE = "site_content";
const ROW_ID = "main";

let client: SupabaseClient | null = null;
let clientKey = "";

function creds() {
  const saved = localStorage.getItem("ayomide.site.v1");
  let url = "";
  let key = "";
  try {
    const parsed = saved ? JSON.parse(saved) : null;
    url = parsed?.content?.integrations?.supabaseUrl ?? "";
    key = parsed?.content?.integrations?.supabaseKey ?? "";
  } catch {
    /* ignore */
  }
  return {
    url: (url || import.meta.env.VITE_SUPABASE_URL || "").trim(),
    key: (key || import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim(),
  };
}

export function supabaseConfigured() {
  const { url, key } = creds();
  return Boolean(url && key);
}

function getClient(): SupabaseClient | null {
  const { url, key } = creds();
  if (!url || !key) return null;
  const id = `${url}::${key}`;
  if (client && clientKey === id) return client;
  client = createClient(url, key, {
    auth: {
      // stay signed in across reloads — the admin is a long-lived workspace,
      // not a one-off form
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: "ayomide.admin.session",
    },
  });
  clientKey = id;
  return client;
}

/** The same client, but only when real credentials exist. Public helper so
    the contact form can post enquiries without importing auth machinery. */
export function publicClient(): SupabaseClient | null {
  return getClient();
}

export function hasBackend() {
  return Boolean(getClient());
}

/* ------------------------------- auth ------------------------------- */

export function authConfigured() {
  return supabaseConfigured();
}

export async function signInAdmin(email: string, password: string) {
  const sb = getClient();
  if (!sb) return { ok: false, message: "Add your Supabase keys first." };

  const cleanEmail = email.trim().toLowerCase();
  const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("invalid login credentials")) {
      return {
        ok: false,
        message: "That email and password do not match an account. Check for typos, or use the reset link below.",
      };
    }
    if (msg.includes("email not confirmed")) {
      return { ok: false, message: "This email is not confirmed yet. Confirm it in Supabase → Authentication → Users." };
    }
    if (msg.includes("failed to fetch") || msg.includes("network")) {
      return { ok: false, message: "Could not reach Supabase. Check the project URL and your connection." };
    }
    return { ok: false, message: error.message };
  }

  if (!data.session) return { ok: false, message: "Signed in but no session was returned. Try again." };
  return { ok: true, message: `Signed in as ${data.session.user.email}.` };
}

export async function signOutAdmin() {
  const sb = getClient();
  await sb?.auth.signOut();
}

export async function currentAdmin(): Promise<string | null> {
  const sb = getClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user?.email ?? null;
}

/** Test connection + table existence. Used by the Settings screen. */
export async function testConnection(): Promise<{ ok: boolean; message: string }> {
  const sb = getClient();
  if (!sb) return { ok: false, message: "Add a project URL and anon key first." };
  const { error } = await sb.from(TABLE).select("id").limit(1);
  if (error) {
    if (error.code === "42P01" || /does not exist/i.test(error.message)) {
      return {
        ok: false,
        message: `Connected, but the "${TABLE}" table is missing. Run the SQL from the setup guide.`,
      };
    }
    return { ok: false, message: error.message };
  }
  return { ok: true, message: `Connected. "${TABLE}" table found.` };
}

export async function pullRemote(): Promise<SiteState | null> {
  const sb = getClient();
  if (!sb) return null;
  try {
    const { data, error } = await sb.from(TABLE).select("data,updated_at").eq("id", ROW_ID).maybeSingle();
    if (error || !data) return null;
    return {
      content: mergeState({ content: data.data }).content,
      updatedAt: new Date(data.updated_at ?? Date.now()).getTime(),
    };
  } catch {
    return null;
  }
}

export async function pushRemote(state: SiteState): Promise<void> {
  const sb = getClient();
  if (!sb) throw new Error("Supabase is not configured.");
  const { error } = await sb.from(TABLE).upsert(
    {
      id: ROW_ID,
      data: state.content,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) throw new Error(error.message);
}

export async function triggerDeploy(hook: string) {
  try {
    await fetch(hook, { method: "POST" });
  } catch {
    /* deploy hooks fail silently — the saved content is already published */
  }
}

export const SQL_SETUP = `-- run once in Supabase → SQL editor
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- anyone may read the published site
create policy "public read site content"
  on public.site_content for select
  using (true);

-- only a signed-in admin may write (uses Supabase email auth)
create policy "admin write site content"
  on public.site_content for insert
  to authenticated
  with check (true);

create policy "admin update site content"
  on public.site_content for update
  to authenticated
  using (true);

insert into public.site_content (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;`;

export const defaultRowHint = defaultContent.version;


const BUCKET = "site-images";

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(meta)?.[1] ?? "image/jpeg";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Replace every "asset:" reference with a public Storage URL. */
async function uploadAssets<T>(value: T): Promise<{ value: T; uploaded: number; failed: number }> {
  const sb = getClient();
  if (!sb) return { value, uploaded: 0, failed: 0 };

  const memo = new Map<string, string | null>();
  let uploaded = 0;
  let failed = 0;

  const visit = async (v: unknown): Promise<unknown> => {
    if (typeof v === "string") {
      if (!isAssetRef(v)) return v;
      if (memo.has(v)) return memo.get(v) ?? v;
      const dataUrl = await getImage(v);
      if (!dataUrl) {
        memo.set(v, null);
        failed++;
        return v;
      }
      const path = `${v.replace("asset:", "")}.jpg`;
      const { error } = await sb.storage.from(BUCKET).upload(path, dataUrlToBlob(dataUrl), {
        upsert: true,
        contentType: "image/jpeg",
      });
      if (error) {
        memo.set(v, null);
        failed++;
        return v;
      }
      const url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      memo.set(v, url);
      uploaded++;
      return url;
    }
    if (Array.isArray(v)) return Promise.all(v.map(visit));
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) out[k] = await visit(val);
      return out;
    }
    return v;
  };

  return { value: (await visit(value)) as T, uploaded, failed };
}

export async function publishContent(state: SiteState): Promise<{ uploaded: number; failed: number }> {
  const { value, uploaded, failed } = await uploadAssets(state.content);
  await pushRemote({ content: value, updatedAt: Date.now() });
  return { uploaded, failed };
}


/* ----------------------------- enquiries ----------------------------- */

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  budget: string | null;
  service: string | null;
  message: string;
  source: string;
  read: boolean;
  created_at: string;
};

/**
 * Save a contact-form submission. Returns the local fallback payload when the
 * backend is unavailable so the caller can still confirm to the visitor.
 */
export async function submitEnquiry(input: {
  name: string;
  email: string;
  company?: string;
  budget?: string;
  service?: string;
  message: string;
  source?: string;
}): Promise<{ ok: boolean; stored: "remote" | "local"; message?: string }> {
  const sb = getClient();
  if (!sb) return { ok: false, stored: "local" };
  const { error } = await sb.from("site_messages").insert({
    name: input.name,
    email: input.email,
    company: input.company || null,
    budget: input.budget || null,
    service: input.service || null,
    message: input.message,
    source: input.source ?? "contact",
  });
  if (error) return { ok: false, stored: "local", message: error.message };
  return { ok: true, stored: "remote" };
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const sb = getClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("site_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !data) return [];
  return data as Enquiry[];
}

export async function markEnquiryRead(id: string, read: boolean) {
  const sb = getClient();
  if (!sb) return;
  await sb.from("site_messages").update({ read }).eq("id", id);
}

export async function deleteEnquiry(id: string) {
  const sb = getClient();
  if (!sb) return;
  await sb.from("site_messages").delete().eq("id", id);
}

/** Row count used by the admin overview badge. */
export async function countUnread(): Promise<number> {
  const sb = getClient();
  if (!sb) return 0;
  const { count } = await sb
    .from("site_messages")
    .select("id", { count: "exact", head: true })
    .eq("read", false);
  return count ?? 0;
}


/* ------------------------------ seeding ------------------------------ */

/**
 * Write the site's default content into an empty project. Only runs when the
 * row has no content yet, so it can never overwrite edited copy.
 */
export async function seedIfEmpty(content: unknown): Promise<boolean> {
  const sb = getClient();
  if (!sb) return false;
  const { data, error } = await sb.from(TABLE).select("data").eq("id", ROW_ID).maybeSingle();
  if (error) return false;
  const existing = data?.data as Record<string, unknown> | undefined;
  if (existing && Object.keys(existing).length > 0) return false;
  const { error: writeError } = await sb
    .from(TABLE)
    .upsert({ id: ROW_ID, data: content, updated_at: new Date().toISOString() }, { onConflict: "id" });
  return !writeError;
}

/* --------------------------- account --------------------------- */

/**
 * Change the signed-in admin's password. Requires an active Supabase session,
 * which is exactly what the admin panel has after signing in.
 */
export async function changePassword(newPassword: string): Promise<{ ok: boolean; message: string }> {
  const sb = getClient();
  if (!sb) return { ok: false, message: "Supabase is not configured." };
  if (newPassword.length < 8) return { ok: false, message: "Use at least 8 characters." };
  const { error } = await sb.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Password updated. Use it next time you sign in." };
}

/** Send a reset email — useful if the password is forgotten. */
export async function sendPasswordReset(): Promise<{ ok: boolean; message: string }> {
  const sb = getClient();
  if (!sb) return { ok: false, message: "Supabase is not configured." };
  const mail = await currentAdmin();
  if (!mail) return { ok: false, message: "Not signed in." };
  const { error } = await sb.auth.resetPasswordForEmail(mail, {
    redirectTo: `${window.location.origin}/#/admin`,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: `Reset link sent to ${mail}.` };
}
