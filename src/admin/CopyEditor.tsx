import { useSite } from "../lib/store";
import { Card, Field, Input, Textarea } from "./ui";
import { Type } from "lucide-react";

const GROUPS: {
  title: string;
  desc: string;
  fields: { path: string[]; label: string; multiline?: boolean }[];
}[] = [
  {
    title: "Hero",
    desc: "The first screen.",
    fields: [
      { path: ["hero", "kicker"], label: "Kicker" },
      { path: ["hero", "titleLead"], label: "Headline lead-in" },
      { path: ["hero", "titleName"], label: "Headline name" },
      { path: ["hero", "titleTail"], label: "Headline tail" },
      { path: ["hero", "subhead"], label: "Subhead", multiline: true },
      { path: ["hero", "quote"], label: "Quote card", multiline: true },
      { path: ["hero", "currently"], label: "Currently card" },
      { path: ["hero", "ctaPrimary"], label: "Primary button" },
      { path: ["hero", "ctaSecondary"], label: "Secondary button" },
    ],
  },
  {
    title: "Sections",
    desc: "Headings for each block.",
    fields: [
      { path: ["services", "eyebrow"], label: "Services eyebrow" },
      { path: ["services", "heading"], label: "Services heading" },
      { path: ["services", "intro"], label: "Services intro", multiline: true },
      { path: ["deliverables", "eyebrow"], label: "Deliverables eyebrow" },
      { path: ["deliverables", "heading"], label: "Deliverables heading" },
      { path: ["work", "eyebrow"], label: "Work eyebrow" },
      { path: ["work", "heading"], label: "Work heading" },
      { path: ["work", "intro"], label: "Work intro", multiline: true },
      { path: ["roi", "eyebrow"], label: "ROI eyebrow" },
      { path: ["roi", "heading"], label: "ROI heading" },
      { path: ["roi", "intro"], label: "ROI intro", multiline: true },
      { path: ["roi", "ctaLabel"], label: "ROI button" },
      { path: ["testimonials", "eyebrow"], label: "Testimonials eyebrow" },
      { path: ["testimonials", "heading"], label: "Testimonials heading" },
    ],
  },
  {
    title: "Contact & footer",
    desc: "The last screen people read.",
    fields: [
      { path: ["contact", "kicker"], label: "Contact kicker" },
      { path: ["contact", "heading"], label: "Contact heading" },
      { path: ["contact", "intro"], label: "Contact intro", multiline: true },
      { path: ["contact", "formHeading"], label: "Form heading" },
      { path: ["finalCta", "heading"], label: "Final CTA heading", multiline: true },
      { path: ["finalCta", "body"], label: "Final CTA body", multiline: true },
      { path: ["finalCta", "primary"], label: "Final CTA primary" },
      { path: ["finalCta", "secondary"], label: "Final CTA secondary" },
      { path: ["footer", "note"], label: "Footer note", multiline: true },
    ],
  },
];

export function CopyEditor() {
  const { content, update } = useSite();

  const read = (path: string[]) => {
    let node: unknown = content;
    for (const key of path) node = (node as Record<string, unknown>)?.[key];
    return String(node ?? "");
  };

  const write = (path: string[], value: string) => {
    update((draft) => {
      let node = draft as unknown as Record<string, unknown>;
      for (const key of path.slice(0, -1)) node = node[key] as Record<string, unknown>;
      node[path[path.length - 1]] = value;
    });
  };

  return (
    <div className="grid gap-5">
      <Card
        title="Every word in one place"
        desc="The full copy deck. Use the sections on the left for images and lists."
        action={<Type size={18} className="text-ink/25" />}
      >
        <div className="grid gap-6">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <p className="text-[0.82rem] font-extrabold text-ink">{g.title}</p>
                <span className="text-[0.74rem] text-muted">— {g.desc}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {g.fields.map((f) => (
                  <Field key={f.path.join(".")} label={f.label} className={f.multiline ? "sm:col-span-2" : ""}>
                    {f.multiline ? (
                      <Textarea value={read(f.path)} onChange={(v) => write(f.path, v)} rows={2} />
                    ) : (
                      <Input value={read(f.path)} onChange={(v) => write(f.path, v)} />
                    )}
                  </Field>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
