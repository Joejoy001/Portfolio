import { useEffect, useState } from "react";
import { resolveImage } from "./imageStore";

/** Resolves asset references to a usable src, with a tiny in-memory cache. */
const cache = new Map<string, string>();

export function useImage(value: string): string {
  const [src, setSrc] = useState(() => (value && cache.has(value) ? cache.get(value)! : value.startsWith("asset:") ? "" : value));

  useEffect(() => {
    let alive = true;
    if (!value) {
      setSrc("");
      return;
    }
    if (cache.has(value)) {
      setSrc(cache.get(value)!);
      return;
    }
    if (!value.startsWith("asset:")) {
      setSrc(value);
      cache.set(value, value);
      return;
    }
    resolveImage(value).then((res) => {
      if (!alive) return;
      cache.set(value, res);
      setSrc(res);
    });
    return () => {
      alive = false;
    };
  }, [value]);

  return src;
}
