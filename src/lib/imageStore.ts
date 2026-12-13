/* Uploaded images live in their own IndexedDB database instead of inside the
   JSON content. The admin keeps short "asset:xxx" references, so text saves
   stay tiny and images never blow the localStorage quota. */
const DB = "ayomide.assets";
const STORE = "images";
const PREFIX = "asset:";

let dbp: Promise<IDBDatabase | null> | null = null;

function open(): Promise<IDBDatabase | null> {
  if (dbp) return dbp;
  dbp = new Promise((resolve) => {
    if (!("indexedDB" in window)) return resolve(null);
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
  return dbp;
}

export function isAssetRef(value: string) {
  return value.startsWith(PREFIX);
}

export async function putImage(dataUrl: string): Promise<string> {
  const db = await open();
  const id = `${PREFIX}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  if (!db) return dataUrl; // no IndexedDB: fall back to inline data url
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(dataUrl, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
  return id;
}

export async function getImage(ref: string): Promise<string | null> {
  if (!isAssetRef(ref)) return null;
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(ref);
    req.onsuccess = () => resolve((req.result as string) ?? null);
    req.onerror = () => resolve(null);
  });
}

export async function deleteImage(ref: string) {
  const db = await open();
  if (!db || !isAssetRef(ref)) return;
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).delete(ref);
}

/**
 * Turn any stored value (asset ref, blob url, data url, remote url) into
 * something an <img src> can render.
 */
export async function resolveImage(value: string): Promise<string> {
  if (!value) return "";
  if (isAssetRef(value)) return (await getImage(value)) ?? "";
  return value;
}

/** Every image kept in this browser, newest first. Used by the Media library. */
export async function listImages(): Promise<{ ref: string; dataUrl: string }[]> {
  const db = await open();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const out: { ref: string; dataUrl: string }[] = [];
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        out.push({ ref: String(cursor.key), dataUrl: String(cursor.value) });
        cursor.continue();
      } else {
        resolve(out.sort((a, b) => (a.ref < b.ref ? 1 : -1)));
      }
    };
    req.onerror = () => resolve([]);
  });
}
