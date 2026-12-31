import { useEffect, useState } from "react";
import { useSite } from "../lib/store";
import { Card } from "./ui";
import { listImages, deleteImage } from "../lib/imageStore";
import { Copy, ImageOff, Trash2 } from "lucide-react";

type Row = { ref: string; dataUrl: string; used: string[] };

export function MediaEditor() {
  const { content } = useSite();
  const [rows, setRows] = useState<Row[]>([]);
  const [copied, setCopied] = useState("");

  const usage = (ref: string): string[] => {
    const hits: string[] = [];
    if (content.identity.aboutImage === ref) hits.push("About portrait");
    if (content.seo.ogImage === ref) hits.push("Share image");
    content.projects.forEach((p) => p.image === ref && hits.push(p.title));
    content.testimonials.items.forEach((t) => t.avatar === ref && hits.push(`Testimonial · ${t.name}`));
    return hits;
  };

  const load = () => {
    listImages().then((list) => setRows(list.map((i) => ({ ...i, used: usage(i.ref) }))));
  };

  useEffect(load, [content]);

  return (
    <div className="grid gap-5">
      <Card
        title="Image library"
        desc="Uploads are compressed and kept in this browser until you publish, then they move to Supabase Storage."
      >
        {rows.length === 0 ? (
          <div className="grid place-items-center rounded-xl border border-dashed border-line py-14 text-center">
            <ImageOff size={22} className="text-ink/60" />
            <p className="mt-2 text-[0.84rem] font-bold text-ink/67">No images uploaded yet</p>
            <p className="mt-1 max-w-xs text-[0.76rem] text-muted">
              Add photos from Home &amp; Hero, Projects or SEO &amp; Sharing.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((r) => (
              <figure key={r.ref} className="overflow-hidden rounded-xl border border-line">
                <div className="aspect-[4/3] bg-cream-deep">
                  <img src={r.dataUrl} alt="" className="h-full w-full object-cover" />
                </div>
                <figcaption className="p-3">
                  <p className="truncate font-mono text-[0.62rem] text-ink/62">{r.ref}</p>
                  <p className="mt-1 text-[0.72rem] font-bold text-ink/60">
                    {r.used.length ? `Used in: ${r.used.join(", ")}` : "Not used yet"}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(r.ref);
                        setCopied(r.ref);
                        setTimeout(() => setCopied(""), 1500);
                      }}
                      className="inline-flex items-center gap-1 text-[0.7rem] font-bold text-ink/67 hover:text-ink"
                    >
                      <Copy size={11} /> {copied === r.ref ? "Copied" : "Copy ref"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (r.used.length) {
                          alert("This image is in use. Remove it from that field first.");
                          return;
                        }
                        void deleteImage(r.ref).then(load);
                      }}
                      className="inline-flex items-center gap-1 text-[0.7rem] font-bold text-red-600/70 hover:text-red-600"
                    >
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
