import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { putImage } from "../lib/imageStore";
import { useImage } from "../lib/useImage";

/* --------------------------------- field --------------------------------- */

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  ...rest
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  return (
    <input
      {...rest}
      type={type}
      className="field"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Textarea({
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      className="field resize-y"
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-line bg-paper p-4">
      <div>
        <p className="text-[0.86rem] font-bold text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-[0.76rem] text-muted">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[var(--accent)]" : "bg-ink/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow transition-all ${
            checked ? "left-[1.4rem]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/* ------------------------------ image picker ------------------------------ */

const MAX_DIM = 1400;
const MAX_BYTES = 2_400_000;

/** Downscale + compress in the browser so saved content stays small. */
async function shrink(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
  if (file.type === "image/svg+xml") return dataUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = dataUrl;
  });

  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let quality = 0.9;
  let out = canvas.toDataURL("image/jpeg", quality);
  while (out.length * 0.75 > MAX_BYTES && quality > 0.45) {
    quality -= 0.1;
    out = canvas.toDataURL("image/jpeg", quality);
  }
  return out;
}

export function ImagePicker({
  label,
  value,
  onChange,
  hint,
  aspect = "aspect-[4/3]",
  placeholder = "Upload a photo",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  aspect?: string;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");
  const preview = useImage(value);

  const pick = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const out = await shrink(file);
      onChange(await putImage(out));
    } catch {
      setErr("Could not read that file. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="label">{label}</label>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div
          className={`relative ${aspect} overflow-hidden rounded-xl border border-line bg-cream-deep`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void pick(e.dataTransfer.files?.[0]);
          }}
        >
          {value && preview ? (
            <>
              <img src={preview} alt={label} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-inverse/80 text-white transition-colors hover:bg-inverse"
                aria-label="Remove image"
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="grid h-full w-full place-items-center p-4 text-center"
            >
              <span>
                {busy ? (
                  <Loader2 size={20} className="mx-auto animate-spin text-[var(--accent)]" />
                ) : (
                  <ImagePlus size={20} className="mx-auto text-ink/65" />
                )}
                <span className="mt-2 block text-[0.78rem] font-bold text-ink/62">
                  {busy ? "Optimising…" : placeholder}
                </span>
                <span className="mt-0.5 block text-[0.68rem] text-ink/62">Drop a file or click</span>
              </span>
            </button>
          )}
        </div>

        <div className="grid content-start gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-inverse px-4 py-2.5 text-[0.82rem] font-bold text-inverse-fg transition-colors hover:bg-inverse"
          >
            <Upload size={14} /> Upload image
          </button>
          <div className="flex gap-2">
            <input
              className="field !py-2 text-[0.8rem]"
              placeholder="…or paste an image URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button
              type="button"
              onClick={() => {
                if (url.trim()) onChange(url.trim());
                setUrl("");
              }}
              className="shrink-0 rounded-xl border border-line px-3 text-[0.78rem] font-bold text-ink/62 hover:border-ink/30"
            >
              Use
            </button>
          </div>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[0.74rem] font-bold text-ink/65 hover:text-ink"
            >
              Clear image
            </button>
          )}
          {hint && <p className="hint">{hint}</p>}
          {err && <p className="text-[0.74rem] font-bold text-red-600">{err}</p>}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void pick(e.target.files?.[0])}
      />
    </div>
  );
}

/* -------------------------------- misc bits -------------------------------- */

export function Card({
  title,
  desc,
  children,
  action,
  className = "",
}: {
  title?: string;
  desc?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-paper p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="display text-[1.15rem] text-ink">{title}</h2>}
            {desc && <p className="mt-1 text-[0.82rem] text-muted">{desc}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function SaveBadge({ at }: { at: number | null }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 15000);
    return () => clearInterval(t);
  }, []);
  if (!at) return null;
  const secs = Math.floor((Date.now() - at) / 1000) + tick * 0;
  const text = secs < 6 ? "Saved just now" : `Saved ${Math.floor(secs / 60) || 1} min ago`;
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold text-ink/67">
      <Check size={13} className="text-mint" /> {text}
    </span>
  );
}

export function Accordion({
  title,
  desc,
  children,
  defaultOpen = false,
  icon,
}: {
  title: string;
  desc?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-cream/60"
      >
        {icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cream-deep text-ink/60">
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9rem] font-extrabold text-ink">{title}</span>
          {desc && <span className="mt-0.5 block text-[0.76rem] text-muted">{desc}</span>}
        </span>
        <ChevronDown
          size={17}
          className={`shrink-0 text-ink/62 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-line p-4 sm:p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return (
    <div
      role="status"
      className={`fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full px-5 py-3 text-[0.84rem] font-bold shadow-xl ${
        ok ? "bg-inverse text-inverse-fg" : "bg-red-600 text-white"
      }`}
    >
      {msg}
    </div>
  );
}
