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
  client = createClient(url, key, { auth: { persistSession: false } });
  clientKey = id;
  return client;
}

/* ------------------------------- auth ------------------------------- */

export function authConfigured() {
  return supabaseConfigured();
}

export async function signInAdmin(email: string, password: string) {
  const sb = getClient();
  if (!sb) return { ok: false, message: "Add your Supabase keys first." };
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Signed in." };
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
