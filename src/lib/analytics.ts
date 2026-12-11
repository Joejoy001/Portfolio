/* Tiny event tracker: writes to localStorage so the admin can see interest,
   and forwards to GA4 when a measurement id is set. */
const KEY = "ayomide.events.v1";
export type Ev = { name: string; at: number; meta?: Record<string, string> };

export function track(name: string, meta?: Record<string, string>) {
  try {
    const raw = localStorage.getItem(KEY);
    const list: Ev[] = raw ? JSON.parse(raw) : [];
    list.push({ name, at: Date.now(), meta });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-400)));
  } catch {
    /* ignore */
  }
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.("event", name, meta ?? {});
}

export function readEvents(): Ev[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Ev[]) : [];
  } catch {
    return [];
  }
}
