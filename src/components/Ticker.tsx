import { Pause, Play, Sparkles } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import { BrandMark, brandColor, type BrandKey } from "./BrandMark";
import { useContent } from "../lib/store";

type Tool = {
  name: string;
  aliases: string[];
  brand?: BrandKey;
  iconColor?: string;
  sparkle?: boolean;
};

const TOOL_CATALOG: Tool[] = [
  { name: "n8n", aliases: ["n8n"], brand: "n8n" },
  { name: "Make", aliases: ["make", "make.com"], brand: "make" },
  { name: "Zapier", aliases: ["zapier"], brand: "zapier" },
  { name: "Airtable", aliases: ["airtable"], brand: "airtable" },
  { name: "Supabase", aliases: ["supabase"], brand: "supabase" },
  { name: "OpenAI", aliases: ["openai", "gpt"], sparkle: true },
  { name: "Claude", aliases: ["claude"], brand: "claude" },
  { name: "Gemini", aliases: ["gemini"] },
  { name: "Groq", aliases: ["groq"] },
  { name: "LangChain", aliases: ["langchain"], brand: "langchain", iconColor: "var(--accent)" },
  { name: "Qwen", aliases: ["qwen"], brand: "qwen" },
  { name: "DeepSeek", aliases: ["deepseek"], brand: "deepseek" },
  { name: "Google Sheets", aliases: ["google sheets"], brand: "googlesheets" },
  { name: "Google Drive", aliases: ["google drive"], brand: "googledrive" },
  { name: "Google Calendar", aliases: ["google calendar"], brand: "googlecalendar" },
  { name: "Google Apps Script", aliases: ["google apps script"], brand: "googleappsscript" },
  { name: "Google Forms", aliases: ["google forms"], brand: "googleforms" },
  { name: "Gmail", aliases: ["gmail"], brand: "gmail" },
  { name: "Calendly", aliases: ["calendly"], brand: "calendly" },
  { name: "Notion", aliases: ["notion"], brand: "notion", iconColor: "var(--color-ink)" },
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"], brand: "postgresql" },
  { name: "React", aliases: ["react"], brand: "react" },
  { name: "Vercel", aliases: ["vercel"], brand: "vercel", iconColor: "var(--color-ink)" },
  { name: "Framer", aliases: ["framer"], brand: "framer", iconColor: "var(--color-ink)" },
  { name: "Lovable", aliases: ["lovable"] },
  { name: "Bolt", aliases: ["bolt"] },
  { name: "Replit", aliases: ["replit"], brand: "replit" },
  { name: "v0", aliases: ["v0"], brand: "v0", iconColor: "var(--color-ink)" },
  { name: "Cursor", aliases: ["cursor"], brand: "cursor", iconColor: "var(--color-ink)" },
  { name: "Cloudinary", aliases: ["cloudinary"], brand: "cloudinary" },
  { name: "WhatsApp", aliases: ["whatsapp"], brand: "whatsapp" },
  { name: "Telegram", aliases: ["telegram"], brand: "telegram" },
];

const NON_TOOL_LABELS = new Set(["google workspace", "email automation"]);

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchesTool(value: string, tool: Tool) {
  const normalized = normalize(value);
  return tool.aliases.some((alias) => normalized.includes(alias));
}

function ToolWordmark({ tool }: { tool: Tool }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[var(--color-ink)]">
      {tool.brand ? (
        <span className="shrink-0" style={{ color: tool.iconColor ?? brandColor(tool.brand) }}>
          <BrandMark brand={tool.brand} size={19} className="block" />
        </span>
      ) : tool.sparkle ? (
        <Sparkles size={19} strokeWidth={2.3} aria-hidden className="shrink-0" />
      ) : null}
      <span className="font-sans text-[0.84rem] font-extrabold tracking-tight sm:text-[0.96rem]">
        {tool.name}
      </span>
    </span>
  );
}

export function Ticker() {
  const { ticker, toolStack } = useContent();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const source = [...ticker, ...toolStack.flatMap((group) => group.items)];
  const knownTools = TOOL_CATALOG.filter((tool) => source.some((entry) => matchesTool(entry, tool)));
  const customTools: Tool[] = [];
  const seen = new Set(knownTools.map((tool) => normalize(tool.name)));

  for (const entry of ticker) {
    const name = entry.trim();
    const key = normalize(name);
    if (
      !name ||
      NON_TOOL_LABELS.has(key) ||
      seen.has(key) ||
      TOOL_CATALOG.some((tool) => matchesTool(name, tool))
    ) {
      continue;
    }
    seen.add(key);
    customTools.push({ name, aliases: [key] });
  }

  const tools = [...knownTools, ...customTools];
  const duration = `${Math.max(30, tools.length * 1.2)}s`;
  const animationPaused = paused || Boolean(reduced);

  return (
    <section aria-label="Tools and platforms I use" className="border-b border-line bg-paper">
      <div className="container-x flex min-h-[5rem] items-center gap-4 py-3 sm:gap-6">
        <span className="shrink-0 font-mono text-[0.62rem] font-medium uppercase tracking-[0.19em] text-muted sm:text-[0.68rem]">
          Tools I use
        </span>
        <span aria-hidden className="h-7 w-px shrink-0 bg-line" />
        <div
          role="region"
          aria-label="Tools and platforms"
          tabIndex={reduced ? 0 : undefined}
          className="tools-marquee-viewport min-w-0 flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div
            className={`marquee-track flex w-max items-center py-1 ${
              animationPaused ? "is-paused" : ""
            }`}
            style={{ animationDuration: duration }}
          >
            <div className="marquee-group flex shrink-0 items-center gap-7 pr-7 sm:gap-9 sm:pr-9">
              {tools.map((tool) => <ToolWordmark key={tool.name} tool={tool} />)}
            </div>
            {!reduced && (
              <div
                aria-hidden
                className="marquee-group marquee-copy-duplicate flex shrink-0 items-center gap-7 pr-7 sm:gap-9 sm:pr-9"
              >
                {tools.map((tool) => <ToolWordmark key={`${tool.name}-repeat`} tool={tool} />)}
              </div>
            )}
          </div>
        </div>
        {!reduced && (
          <button
            type="button"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-bg-sunk hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Resume tools marquee" : "Pause tools marquee"}
            title={paused ? "Resume tools marquee" : "Pause tools marquee"}
          >
            {paused ? <Play size={14} fill="currentColor" aria-hidden /> : <Pause size={14} aria-hidden />}
          </button>
        )}
      </div>
    </section>
  );
}
