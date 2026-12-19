export type PaletteId = "paper" | "slate" | "sage" | "rose" | "lavender" | "honey";
export type PaletteMode = "light" | "dark";

export type PaletteTokens = {
  bg: string;
  bgSunk: string;
  paper: string;
  line: string;
  ink: string;
  ink2: string;
  ink3: string;
  muted: string;
  inverse: string;
  inverseFg: string;
  mint: string;
};

export type PalettePreset = {
  id: PaletteId;
  name: string;
  accent: string;
  accentSoft: string;
  preview: [string, string, string];
  light: PaletteTokens;
  dark: PaletteTokens;
};

/**
 * Full colour systems, not just an accent swatch. Each preset covers the page,
 * cards, type, rules and inverse panels in both appearance modes. Dark mode
 * keeps a true-black canvas while letting each preset tint its raised surfaces.
 */
export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: "paper",
    name: "Paper",
    accent: "#ef382f",
    accentSoft: "#ffe5e0",
    preview: ["#faf9f6", "#ef382f", "#ffffff"],
    light: {
      bg: "#faf9f6", bgSunk: "#f1efe9", paper: "#ffffff", line: "#e6e2d9",
      ink: "#181816", ink2: "#292824", ink3: "#403f39", muted: "#686760",
      inverse: "#171715", inverseFg: "#f6f4ef", mint: "#14825f",
    },
    dark: {
      bg: "#000000", bgSunk: "#080808", paper: "#0d0d0d", line: "#262626",
      ink: "#f2f2ef", ink2: "#dfdfdc", ink3: "#c7c7c3", muted: "#a09f99",
      inverse: "#151515", inverseFg: "#f6f4ef", mint: "#3ddc9a",
    },
  },
  {
    id: "slate",
    name: "Slate",
    accent: "#3659d9",
    accentSoft: "#e7edff",
    preview: ["#f2f4f8", "#3659d9", "#ffffff"],
    light: {
      bg: "#f2f4f8", bgSunk: "#e8ecf2", paper: "#ffffff", line: "#dce2eb",
      ink: "#191e29", ink2: "#292f3c", ink3: "#3d4554", muted: "#616b7a",
      inverse: "#171d29", inverseFg: "#f5f7fb", mint: "#167c5b",
    },
    dark: {
      bg: "#000000", bgSunk: "#080a0f", paper: "#0b0e14", line: "#252a35",
      ink: "#f0f3fa", ink2: "#dee3ed", ink3: "#c5cbd9", muted: "#9ba4b5",
      inverse: "#131821", inverseFg: "#f5f7fb", mint: "#3ddc9a",
    },
  },
  {
    id: "sage",
    name: "Sage",
    accent: "#28694a",
    accentSoft: "#e0f1e5",
    preview: ["#f4f7f2", "#28694a", "#ffffff"],
    light: {
      bg: "#f4f7f2", bgSunk: "#e9efe6", paper: "#ffffff", line: "#dce5d9",
      ink: "#1b241d", ink2: "#2b352d", ink3: "#414b43", muted: "#626d63",
      inverse: "#18231b", inverseFg: "#f4f8f3", mint: "#147a57",
    },
    dark: {
      bg: "#000000", bgSunk: "#080d09", paper: "#0b100c", line: "#252e27",
      ink: "#eff5ef", ink2: "#dce6dd", ink3: "#c3d0c4", muted: "#9aa89b",
      inverse: "#121b15", inverseFg: "#f4f8f3", mint: "#55dda0",
    },
  },
  {
    id: "rose",
    name: "Rose",
    accent: "#bd3150",
    accentSoft: "#fbe4e9",
    preview: ["#fcf4f4", "#bd3150", "#fffdfd"],
    light: {
      bg: "#fcf4f4", bgSunk: "#f4e8e9", paper: "#fffdfd", line: "#ead9dc",
      ink: "#271a1e", ink2: "#38272c", ink3: "#4d3a40", muted: "#76636a",
      inverse: "#24171b", inverseFg: "#fff5f6", mint: "#168061",
    },
    dark: {
      bg: "#000000", bgSunk: "#10080a", paper: "#11090c", line: "#302229",
      ink: "#f6eff1", ink2: "#e8dce0", ink3: "#d1c1c6", muted: "#ad9ba1",
      inverse: "#1c1115", inverseFg: "#fff5f6", mint: "#4cdda1",
    },
  },
  {
    id: "lavender",
    name: "Lavender",
    accent: "#704fc2",
    accentSoft: "#eee8ff",
    preview: ["#f6f3fb", "#704fc2", "#ffffff"],
    light: {
      bg: "#f6f3fb", bgSunk: "#ece8f5", paper: "#ffffff", line: "#e2dced",
      ink: "#211d2a", ink2: "#312b3b", ink3: "#474052", muted: "#696274",
      inverse: "#201a2b", inverseFg: "#f7f4ff", mint: "#167c5e",
    },
    dark: {
      bg: "#000000", bgSunk: "#0d0913", paper: "#0e0a15", line: "#2b2337",
      ink: "#f3effb", ink2: "#e1daef", ink3: "#c9bfdc", muted: "#a49bb5",
      inverse: "#181321", inverseFg: "#f7f4ff", mint: "#4bdba0",
    },
  },
  {
    id: "honey",
    name: "Honey",
    accent: "#a55c0c",
    accentSoft: "#fff0d8",
    preview: ["#faf6ed", "#a55c0c", "#fffefa"],
    light: {
      bg: "#faf6ed", bgSunk: "#f0e8d8", paper: "#fffefa", line: "#e7ddca",
      ink: "#251f16", ink2: "#372e20", ink3: "#4d4130", muted: "#716653",
      inverse: "#211a11", inverseFg: "#fff9ed", mint: "#187a5d",
    },
    dark: {
      bg: "#000000", bgSunk: "#100b05", paper: "#110c06", line: "#30271a",
      ink: "#f7f1e5", ink2: "#e8ddc9", ink3: "#d0c1a5", muted: "#b0a184",
      inverse: "#1e170d", inverseFg: "#fff9ed", mint: "#4cdda1",
    },
  },
];

export function getPalette(id: string): PalettePreset {
  return PALETTE_PRESETS.find((palette) => palette.id === id) ?? PALETTE_PRESETS[0];
}

export function isHexColor(value: string): boolean {
  return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value.trim());
}

function rgbFromHex(value: string): [number, number, number] {
  const hex = value.trim().replace(/^#/, "");
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
  return [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16)) as [number, number, number];
}

function hexFromRgb(rgb: [number, number, number]): string {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

/** Mix a hex colour with another colour by the given fraction (0 to 1). */
export function mixHex(color: string, withColor: string, amount: number): string {
  if (!isHexColor(color) || !isHexColor(withColor)) return color;
  const a = rgbFromHex(color);
  const b = rgbFromHex(withColor);
  return hexFromRgb(a.map((channel, index) => channel * (1 - amount) + b[index] * amount) as [number, number, number]);
}

function luminance(color: string): number {
  const channels = rgbFromHex(color).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** Keep accent text readable on either page mode, including custom colours. */
export function ensureContrast(foreground: string, background: string, minimum = 4.5): string {
  if (!isHexColor(foreground) || !isHexColor(background) || contrastRatio(foreground, background) >= minimum) {
    return foreground;
  }

  const target = luminance(background) > 0.45 ? "#000000" : "#ffffff";
  let low = 0;
  let high = 1;
  for (let i = 0; i < 20; i += 1) {
    const middle = (low + high) / 2;
    if (contrastRatio(mixHex(foreground, target, middle), background) >= minimum) high = middle;
    else low = middle;
  }
  return mixHex(foreground, target, high);
}
