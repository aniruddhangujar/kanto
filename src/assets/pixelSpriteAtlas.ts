import { TrainerCustomization } from "@/types/pokemon";

export type SpriteCategory = "characters" | "buildings" | "environment";
export type SpriteDirection = "down" | "up" | "left" | "right";
export type TraversalMode = "walk" | "surf" | "dive";

export interface CharacterSpriteOptions {
  dir?: SpriteDirection;
  frame?: number;
  mode?: TraversalMode;
  trainer?: TrainerCustomization;
  shirtColor?: number;
  hairColor?: number;
  hatColor?: number;
}

export interface BuildingSpriteOptions {
  roofColor?: number;
  wallColor?: number;
  label?: string;
}

export interface EnvironmentSpriteOptions {
  color?: number;
}

type OverrideEntry =
  | { status: "pending" }
  | { status: "missing" }
  | { status: "loaded"; img: HTMLImageElement };

const spriteCache = new Map<string, HTMLCanvasElement>();
const overrideCache = new Map<string, OverrideEntry>();

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function hexFromNumber(num: number | undefined, fallback: string): string {
  if (typeof num !== "number" || Number.isNaN(num)) return fallback;
  return `#${(num >>> 0).toString(16).padStart(6, "0").slice(-6)}`;
}

function adjustHex(hex: string, delta: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + delta));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + delta));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + delta));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function tryLoadOverride(category: SpriteCategory, key: string): HTMLImageElement | null {
  if (!isBrowser()) return null;
  const cacheKey = `${category}/${key}`;
  const existing = overrideCache.get(cacheKey);
  if (existing) {
    if (existing.status === "loaded" && existing.img.complete && existing.img.naturalWidth > 0) {
      return existing.img;
    }
    return null;
  }

  overrideCache.set(cacheKey, { status: "pending" });
  const img = new Image();
  img.onload = () => {
    if (img.naturalWidth > 0) {
      overrideCache.set(cacheKey, { status: "loaded", img });
    } else {
      overrideCache.set(cacheKey, { status: "missing" });
    }
  };
  img.onerror = () => {
    overrideCache.set(cacheKey, { status: "missing" });
  };
  img.src = `/sprites/${category}/${key}.png`;
  return null;
}

interface CharacterPalette {
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  pants: string;
  shoes: string;
  hat?: string;
  hatBand?: string;
  cape?: string;
  coat?: boolean;
  glasses?: boolean;
  emblem?: string;
}

function getCharacterPalette(key: string, opts?: CharacterSpriteOptions): CharacterPalette {
  if (key === "player" && opts?.trainer) {
    const tr = opts.trainer;
    const hatColor =
      tr.hat === "none"
        ? undefined
        : tr.hat === "crown"
        ? "#facc15"
        : tr.hat === "beanie"
        ? "#38bdf8"
        : tr.hat === "sunhat"
        ? "#fde68a"
        : "#dc2626";
    return {
      skin: tr.skin || "#fde68a",
      hair: tr.hairColor || "#1e293b",
      shirt: tr.outfit || "#2563eb",
      accent: "#ffffff",
      pants: "#1e293b",
      shoes: tr.shoes || "#ef4444",
      hat: hatColor,
      hatBand: tr.hat === "crown" ? "#f59e0b" : "#f8fafc",
    };
  }

  // Regional Professors (Gen 1–9)
  const profPalettes: Record<string, CharacterPalette> = {
    prof_kanto: { skin: "#f5cba7", hair: "#94a3b8", shirt: "#991b1b", accent: "#f8fafc", pants: "#475569", shoes: "#1e293b", coat: true },
    prof_johto: { skin: "#fde68a", hair: "#78350f", shirt: "#38bdf8", accent: "#f8fafc", pants: "#334155", shoes: "#451a03", coat: true, glasses: true },
    prof_hoenn: { skin: "#f5cba7", hair: "#451a03", shirt: "#16a34a", accent: "#f8fafc", pants: "#78350f", shoes: "#dc2626", coat: true },
    prof_sinnoh: { skin: "#f5cba7", hair: "#e2e8f0", shirt: "#312e81", accent: "#f8fafc", pants: "#1e293b", shoes: "#0f172a", coat: true },
    prof_unova: { skin: "#fde68a", hair: "#92400e", shirt: "#10b981", accent: "#f8fafc", pants: "#334155", shoes: "#0f766e", coat: true },
    prof_kalos: { skin: "#f5cba7", hair: "#1e293b", shirt: "#2563eb", accent: "#f8fafc", pants: "#0f172a", shoes: "#334155", coat: true },
    prof_alola: { skin: "#d4a373", hair: "#1e293b", shirt: "#f8fafc", accent: "#10b981", pants: "#334155", shoes: "#0ea5e9", hat: "#ffffff", hatBand: "#10b981", coat: true, glasses: true },
    prof_galar: { skin: "#fde68a", hair: "#cbd5e1", shirt: "#7c3aed", accent: "#f8fafc", pants: "#475569", shoes: "#312e81", coat: true, glasses: true },
    prof_paldea: { skin: "#f5cba7", hair: "#cbd5e1", shirt: "#dc2626", accent: "#facc15", pants: "#1e293b", shoes: "#451a03", glasses: true },
  };
  if (profPalettes[key]) return profPalettes[key];

  // Regional Villain Bosses & Grunts (Gen 1–9)
  const villainPalettes: Record<string, CharacterPalette> = {
    villain_kanto: { skin: "#f5cba7", hair: "#1e293b", shirt: "#1e293b", accent: "#dc2626", pants: "#0f172a", shoes: "#000000", emblem: "R" },
    grunt_kanto: { skin: "#fde68a", hair: "#334155", shirt: "#0f172a", accent: "#dc2626", pants: "#0f172a", shoes: "#334155", hat: "#1e293b", hatBand: "#dc2626", emblem: "R" },
    villain_johto: { skin: "#fde68a", hair: "#38bdf8", shirt: "#e2e8f0", accent: "#dc2626", pants: "#1e293b", shoes: "#0f172a", emblem: "R" },
    grunt_johto: { skin: "#fde68a", hair: "#475569", shirt: "#0f172a", accent: "#ef4444", pants: "#1e293b", shoes: "#000000", hat: "#0f172a", emblem: "R" },
    villain_hoenn: { skin: "#f5cba7", hair: "#451a03", shirt: "#991b1b", accent: "#f97316", pants: "#1e293b", shoes: "#451a03", glasses: true, cape: "#7f1d1d", emblem: "M" },
    grunt_hoenn: { skin: "#fde68a", hair: "#1e293b", shirt: "#dc2626", accent: "#0f172a", pants: "#1e293b", shoes: "#451a03", hat: "#dc2626", hatBand: "#0f172a" },
    villain_sinnoh: { skin: "#fde68a", hair: "#0284c7", shirt: "#cbd5e1", accent: "#facc15", pants: "#0f172a", shoes: "#1e293b", emblem: "G" },
    grunt_sinnoh: { skin: "#fde68a", hair: "#22d3ee", shirt: "#334155", accent: "#facc15", pants: "#0f172a", shoes: "#1e293b", hat: "#22d3ee", emblem: "G" },
    villain_unova: { skin: "#fde68a", hair: "#4ade80", shirt: "#4c1d95", accent: "#facc15", pants: "#1e1b4b", shoes: "#312e81", cape: "#3b0764", glasses: true },
    grunt_unova: { skin: "#f5cba7", hair: "#334155", shirt: "#1e293b", accent: "#38bdf8", pants: "#0f172a", shoes: "#334155", hat: "#1e293b", hatBand: "#38bdf8" },
    villain_kalos: { skin: "#f5cba7", hair: "#dc2626", shirt: "#1e293b", accent: "#f97316", pants: "#0f172a", shoes: "#000000", glasses: true },
    grunt_kalos: { skin: "#fde68a", hair: "#f97316", shirt: "#dc2626", accent: "#f8fafc", pants: "#0f172a", shoes: "#1e293b", glasses: true },
    villain_alola: { skin: "#d4a373", hair: "#f8fafc", shirt: "#0f172a", accent: "#e2e8f0", pants: "#334155", shoes: "#f8fafc", glasses: true, hat: "#1e293b" },
    grunt_alola: { skin: "#d4a373", hair: "#1e293b", shirt: "#1e293b", accent: "#f8fafc", pants: "#334155", shoes: "#0f172a", hat: "#1e293b", hatBand: "#f8fafc" },
    villain_galar: { skin: "#f5cba7", hair: "#1e293b", shirt: "#1e3a8a", accent: "#facc15", pants: "#1e293b", shoes: "#0f172a" },
    grunt_galar: { skin: "#fde68a", hair: "#334155", shirt: "#f8fafc", accent: "#f59e0b", pants: "#1e293b", shoes: "#334155", hat: "#0f172a", hatBand: "#f59e0b" },
    villain_paldea: { skin: "#fde68a", hair: "#ef4444", shirt: "#4338ca", accent: "#f472b6", pants: "#1e293b", shoes: "#0284c7", glasses: true },
    grunt_paldea: { skin: "#fde68a", hair: "#1e293b", shirt: "#facc15", accent: "#dc2626", pants: "#1e293b", shoes: "#dc2626", hat: "#334155", hatBand: "#facc15" },
  };
  if (villainPalettes[key]) return villainPalettes[key];

  // Gym Leaders & Champions
  if (key.startsWith("champion_")) {
    const capeColors: Record<string, string> = {
      champion_kanto: "#dc2626",
      champion_johto: "#dc2626",
      champion_hoenn: "#38bdf8",
      champion_sinnoh: "#1e293b",
      champion_unova: "#ec4899",
      champion_kalos: "#f8fafc",
      champion_alola: "#f59e0b",
      champion_galar: "#7c3aed",
      champion_paldea: "#312e81",
    };
    return {
      skin: "#fde68a",
      hair: key === "champion_sinnoh" ? "#fef08a" : key === "champion_hoenn" ? "#94a3b8" : "#451a03",
      shirt: "#4f46e5",
      accent: "#facc15",
      pants: "#1e293b",
      shoes: "#0f172a",
      hat: "#facc15",
      hatBand: "#f59e0b",
      cape: capeColors[key] || "#7c3aed",
    };
  }
  if (key.startsWith("gym_leader_")) {
    return {
      skin: "#f5cba7",
      hair: "#1e293b",
      shirt: "#d97706",
      accent: "#fef08a",
      pants: "#1e293b",
      shoes: "#451a03",
      cape: "#92400e",
    };
  }

  // Standard NPCs
  const npcPalettes: Record<string, CharacterPalette> = {
    nurse_joy: { skin: "#fde68a", hair: "#f472b6", shirt: "#fb7185", accent: "#ffffff", pants: "#fda4af", shoes: "#ffffff", hat: "#ffffff", hatBand: "#e11d48" },
    league_medic: { skin: "#fde68a", hair: "#f9a8d4", shirt: "#e11d48", accent: "#ffffff", pants: "#f8fafc", shoes: "#e11d48", hat: "#ffffff", hatBand: "#e11d48" },
    mart_clerk: { skin: "#fde68a", hair: "#1e293b", shirt: "#0284c7", accent: "#f8fafc", pants: "#1e293b", shoes: "#0f172a", hat: "#0284c7", hatBand: "#38bdf8" },
    youngster: { skin: "#fde68a", hair: "#78350f", shirt: "#facc15", accent: "#f97316", pants: "#2563eb", shoes: "#dc2626", hat: "#2563eb", hatBand: "#f8fafc" },
    hiker: { skin: "#d4a373", hair: "#451a03", shirt: "#b45309", accent: "#78350f", pants: "#334155", shoes: "#451a03", hat: "#78350f", hatBand: "#d97706" },
    swimmer: { skin: "#f5cba7", hair: "#fde047", shirt: "#06b6d4", accent: "#e0f2fe", pants: "#0284c7", shoes: "#38bdf8", glasses: true },
    diver: { skin: "#fde68a", hair: "#0284c7", shirt: "#0f172a", accent: "#22d3ee", pants: "#0284c7", shoes: "#facc15", hat: "#0284c7", glasses: true },
    ace_trainer: { skin: "#f5cba7", hair: "#0f172a", shirt: "#7c3aed", accent: "#facc15", pants: "#1e293b", shoes: "#4c1d95", glasses: true },
    aide: { skin: "#fde68a", hair: "#1e293b", shirt: "#38bdf8", accent: "#ffffff", pants: "#1e293b", shoes: "#0f172a", coat: true },
    elder: { skin: "#f5cba7", hair: "#e2e8f0", shirt: "#9333ea", accent: "#f5d0fe", pants: "#4c1d95", shoes: "#451a03" },
    stylist: { skin: "#fde68a", hair: "#fde047", shirt: "#db2777", accent: "#fbcfe8", pants: "#831843", shoes: "#f472b6", hat: "#be185d" },
    daycare_couple: { skin: "#f5cba7", hair: "#78350f", shirt: "#ea580c", accent: "#fed7aa", pants: "#1d4ed8", shoes: "#451a03", hat: "#facc15", hatBand: "#dc2626" },
    mom: { skin: "#fde68a", hair: "#78350f", shirt: "#f43f5e", accent: "#fef3c7", pants: "#be123c", shoes: "#9f1239" },
    gym_guide: { skin: "#f5cba7", hair: "#1e293b", shirt: "#10b981", accent: "#fef08a", pants: "#064e3b", shoes: "#1e293b", hat: "#f59e0b", glasses: true },
  };
  if (npcPalettes[key]) return npcPalettes[key];

  return {
    skin: "#fde68a",
    hair: hexFromNumber(opts?.hairColor, "#1e293b"),
    shirt: hexFromNumber(opts?.shirtColor, "#3b82f6"),
    accent: "#ffffff",
    pants: "#1e293b",
    shoes: "#0f172a",
    hat: opts?.hatColor ? hexFromNumber(opts.hatColor, "#dc2626") : undefined,
  };
}

function drawTerminalSprite(ctx: CanvasRenderingContext2D, isLinkCable: boolean) {
  // Base cabinet
  px(ctx, 4, 8, 16, 22, "#1e293b");
  px(ctx, 5, 9, 14, 20, isLinkCable ? "#312e81" : "#0f172a");
  // Screen
  px(ctx, 6, 10, 12, 9, isLinkCable ? "#8b5cf6" : "#0ea5e9");
  px(ctx, 7, 11, 10, 7, isLinkCable ? "#c4b5fd" : "#7dd3fc");
  // Pixel Pokéball / Link emblem on screen
  px(ctx, 10, 12, 4, 2, isLinkCable ? "#ec4899" : "#ef4444");
  px(ctx, 10, 14, 4, 2, "#ffffff");
  px(ctx, 11, 13, 2, 2, "#0f172a");
  // Keyboard / Ports
  px(ctx, 6, 21, 12, 3, "#475569");
  px(ctx, 7, 22, 2, 1, "#facc15");
  px(ctx, 11, 22, 2, 1, "#4ade80");
  px(ctx, 15, 22, 2, 1, "#f43f5e");
}

function drawCharacterCanvas(key: string, opts?: CharacterSpriteOptions): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(24, 32);
  if (key === "pc_terminal") {
    drawTerminalSprite(ctx, false);
    return canvas;
  }
  if (key === "link_cable") {
    drawTerminalSprite(ctx, true);
    return canvas;
  }

  const p = getCharacterPalette(key, opts);
  const dir = opts?.dir ?? "down";
  const frame = (opts?.frame ?? 0) % 3;
  const mode = opts?.mode ?? "walk";
  const stepLeft = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const stepRight = -stepLeft;
  const bob = frame === 0 ? 0 : -1;

  // Optional Surf mount underneath
  if (mode === "surf") {
    px(ctx, 3, 22, 18, 7, "#0284c7");
    px(ctx, 5, 20, 14, 3, "#38bdf8");
    px(ctx, 2, 24, 4, 3, "#0ea5e9");
    px(ctx, 18, 24, 4, 3, "#0ea5e9");
    px(ctx, 7, 21, 10, 2, "#bae6fd");
  }

  // Optional flowing cape behind body
  if (p.cape) {
    px(ctx, 5, 14 + bob, 14, 12, adjustHex(p.cape, -20));
    px(ctx, 6, 15 + bob, 12, 10, p.cape);
  }

  // Dark head outline + hair + skin
  px(ctx, 6, 3 + bob, 12, 11, "#0f172a");
  px(ctx, 7, 4 + bob, 10, 9, p.skin);

  // Hair styles
  if (dir === "up") {
    px(ctx, 7, 4 + bob, 10, 9, p.hair);
    px(ctx, 8, 5 + bob, 8, 2, adjustHex(p.hair, 20));
  } else if (dir === "left") {
    px(ctx, 7, 4 + bob, 10, 3, p.hair);
    px(ctx, 13, 6 + bob, 4, 6, p.hair);
    px(ctx, 8, 8 + bob, 2, 2, "#0f172a"); // eye
  } else if (dir === "right") {
    px(ctx, 7, 4 + bob, 10, 3, p.hair);
    px(ctx, 7, 6 + bob, 4, 6, p.hair);
    px(ctx, 14, 8 + bob, 2, 2, "#0f172a"); // eye
  } else {
    px(ctx, 7, 4 + bob, 10, 3, p.hair);
    px(ctx, 7, 6 + bob, 2, 4, p.hair);
    px(ctx, 15, 6 + bob, 2, 4, p.hair);
    // Eyes
    px(ctx, 9, 8 + bob, 2, 2, "#0f172a");
    px(ctx, 13, 8 + bob, 2, 2, "#0f172a");
    if (p.glasses) {
      px(ctx, 8, 8 + bob, 3, 2, "#22d3ee");
      px(ctx, 13, 8 + bob, 3, 2, "#22d3ee");
      px(ctx, 11, 8 + bob, 2, 1, "#0f172a");
    }
  }

  // Hat / Crown / Nurse Cap
  if (p.hat) {
    px(ctx, 6, 2 + bob, 12, 4, p.hat);
    if (p.hatBand) {
      px(ctx, 7, 4 + bob, 10, 1, p.hatBand);
    }
    if (dir === "down") {
      px(ctx, 7, 5 + bob, 10, 1, adjustHex(p.hat, -30));
    }
  }

  // Dive visor & bubbles
  if (mode === "dive") {
    px(ctx, 7, 7 + bob, 10, 4, "#38bdf8");
    px(ctx, 8, 8 + bob, 8, 2, "#bae6fd");
    px(ctx, 19, 4, 2, 2, "#e0f2fe");
    px(ctx, 20, 1, 2, 2, "#bae6fd");
  }

  // Torso & coat
  const bodyY = 14 + bob;
  px(ctx, 5, bodyY, 14, 9, "#0f172a");
  px(ctx, 6, bodyY + 1, 12, 7, p.shirt);
  if (p.coat) {
    px(ctx, 6, bodyY + 1, 4, 8, "#f8fafc");
    px(ctx, 14, bodyY + 1, 4, 8, "#f8fafc");
    px(ctx, 10, bodyY + 1, 4, 6, p.shirt);
  } else {
    px(ctx, 10, bodyY + 1, 4, 4, p.accent);
  }

  // Arms
  px(ctx, 4, bodyY + 1 + stepLeft, 2, 6, p.coat ? "#f8fafc" : adjustHex(p.shirt, -15));
  px(ctx, 18, bodyY + 1 + stepRight, 2, 6, p.coat ? "#f8fafc" : adjustHex(p.shirt, -15));
  px(ctx, 4, bodyY + 6 + stepLeft, 2, 2, p.skin);
  px(ctx, 18, bodyY + 6 + stepRight, 2, 2, p.skin);

  // Legs & Shoes (hidden on surf raft)
  if (mode !== "surf") {
    px(ctx, 7, 23 + stepLeft, 4, 4, p.pants);
    px(ctx, 13, 23 + stepRight, 4, 4, p.pants);
    px(ctx, 7, 27 + stepLeft, 4, 3, p.shoes);
    px(ctx, 13, 27 + stepRight, 4, 3, p.shoes);
  }

  return canvas;
}

function drawBuildingCanvas(key: string, opts?: BuildingSpriteOptions): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(80, 64);
  const roof = hexFromNumber(opts?.roofColor, key === "pokecenter" ? "#e11d48" : key === "pokemart" ? "#0284c7" : key === "gym" ? "#d97706" : "#0d9488");
  const wall = hexFromNumber(opts?.wallColor, "#f8fafc");
  const roofDark = adjustHex(roof, -35);
  const roofLight = adjustHex(roof, 25);
  const wallDark = adjustHex(wall, -25);

  // Pitched / Stepped Roof
  px(ctx, 6, 6, 68, 22, "#0f172a");
  px(ctx, 8, 8, 64, 18, roof);
  px(ctx, 10, 8, 60, 4, roofLight);
  px(ctx, 8, 22, 64, 4, roofDark);

  // Roof shingles / stripes
  for (let rx = 12; rx < 68; rx += 8) {
    px(ctx, rx, 13, 2, 8, roofDark);
  }

  // Wall body
  px(ctx, 8, 28, 64, 34, "#0f172a");
  px(ctx, 10, 29, 60, 31, wall);
  px(ctx, 10, 54, 60, 6, wallDark);

  // Building-specific architectural details
  if (key === "pokecenter") {
    // Iconic Poké Ball crest on roof
    px(ctx, 33, 9, 14, 14, "#ffffff");
    px(ctx, 34, 10, 12, 6, "#ef4444");
    px(ctx, 33, 15, 14, 2, "#0f172a");
    px(ctx, 38, 14, 4, 4, "#ffffff");
    // Glowing blue side windows
    px(ctx, 15, 36, 14, 12, "#0284c7");
    px(ctx, 17, 38, 10, 8, "#7dd3fc");
    px(ctx, 51, 36, 14, 12, "#0284c7");
    px(ctx, 53, 38, 10, 8, "#7dd3fc");
    // Sliding glass double doors
    px(ctx, 33, 40, 14, 20, "#0f172a");
    px(ctx, 35, 42, 4, 18, "#38bdf8");
    px(ctx, 41, 42, 4, 18, "#38bdf8");
  } else if (key === "pokemart") {
    // Blue MART banner
    px(ctx, 22, 11, 36, 10, "#0f172a");
    px(ctx, 24, 13, 32, 6, "#38bdf8");
    // Display windows
    px(ctx, 14, 36, 18, 12, "#0f172a");
    px(ctx, 16, 38, 14, 8, "#bae6fd");
    px(ctx, 48, 36, 18, 12, "#0f172a");
    px(ctx, 50, 38, 14, 8, "#bae6fd");
    px(ctx, 35, 40, 10, 20, "#0f172a");
    px(ctx, 37, 42, 6, 18, "#38bdf8");
  } else if (key === "game_corner") {
    // Retro Neon Game Corner Marquee
    px(ctx, 18, 9, 44, 12, "#312e81");
    px(ctx, 20, 11, 40, 8, "#facc15");
    px(ctx, 26, 13, 6, 4, "#dc2626");
    px(ctx, 37, 13, 6, 4, "#dc2626");
    px(ctx, 48, 13, 6, 4, "#dc2626");
    px(ctx, 14, 35, 15, 13, "#7c3aed");
    px(ctx, 16, 37, 11, 9, "#f472b6");
    px(ctx, 51, 35, 15, 13, "#7c3aed");
    px(ctx, 53, 37, 11, 9, "#f472b6");
    px(ctx, 34, 40, 12, 20, "#1e293b");
    px(ctx, 36, 42, 8, 18, "#fbbf24");
  } else if (key === "gym") {
    // Twin stone pillars + trophy arch
    px(ctx, 13, 29, 7, 31, "#cbd5e1");
    px(ctx, 60, 29, 7, 31, "#cbd5e1");
    px(ctx, 35, 10, 10, 10, "#facc15");
    px(ctx, 24, 35, 9, 10, "#f59e0b");
    px(ctx, 47, 35, 9, 10, "#f59e0b");
    px(ctx, 34, 39, 12, 21, "#451a03");
    px(ctx, 36, 41, 8, 19, "#92400e");
  } else if (key === "elm_lab" || key === "regional_lab") {
    // Chimney + solar skylight + large lab windows
    px(ctx, 14, 1, 7, 8, "#64748b");
    px(ctx, 52, 9, 14, 9, "#38bdf8");
    px(ctx, 15, 34, 16, 12, "#0284c7");
    px(ctx, 17, 36, 12, 8, "#bae6fd");
    px(ctx, 49, 34, 16, 12, "#0284c7");
    px(ctx, 51, 36, 12, 8, "#bae6fd");
    px(ctx, 35, 40, 10, 20, "#334155");
    px(ctx, 37, 42, 6, 18, "#94a3b8");
  } else {
    // House / Boutique / Daycare with chimney, flower boxes & wooden door
    px(ctx, 58, 1, 7, 8, "#991b1b");
    px(ctx, 15, 35, 14, 11, "#1e293b");
    px(ctx, 17, 37, 10, 7, "#7dd3fc");
    px(ctx, 15, 46, 14, 4, "#15803d");
    px(ctx, 51, 35, 14, 11, "#1e293b");
    px(ctx, 53, 37, 10, 7, "#7dd3fc");
    px(ctx, 51, 46, 14, 4, "#15803d");
    px(ctx, 34, 40, 12, 20, "#451a03");
    px(ctx, 36, 42, 8, 18, "#92400e");
    px(ctx, 42, 50, 2, 2, "#facc15");
  }

  return canvas;
}

function drawEnvironmentCanvas(key: string, opts?: EnvironmentSpriteOptions): HTMLCanvasElement {
  if (key.startsWith("tree_")) {
    const [canvas, ctx] = makeCanvas(40, 48);
    const leafMain =
      key === "tree_sakura"
        ? "#f472b6"
        : key === "tree_snow"
        ? "#e0f2fe"
        : key === "tree_palm"
        ? "#22c55e"
        : "#16a34a";
    const leafDark = adjustHex(leafMain, -35);
    const leafLight = adjustHex(leafMain, 30);

    // Trunk
    px(ctx, 16, 28, 8, 18, "#451a03");
    px(ctx, 17, 28, 6, 17, "#78350f");
    px(ctx, 18, 29, 2, 15, "#92400e");

    if (key === "tree_pine") {
      px(ctx, 12, 4, 16, 8, leafDark);
      px(ctx, 8, 12, 24, 9, leafMain);
      px(ctx, 4, 21, 32, 10, leafDark);
      px(ctx, 14, 6, 10, 4, leafLight);
    } else {
      // Lush layered pixel canopy
      px(ctx, 6, 10, 28, 20, "#0f172a");
      px(ctx, 7, 11, 26, 18, leafDark);
      px(ctx, 10, 6, 20, 14, leafMain);
      px(ctx, 12, 8, 12, 6, leafLight);
      px(ctx, 7, 15, 8, 8, leafMain);
      px(ctx, 25, 16, 8, 8, leafMain);
    }
    return canvas;
  }

  if (key === "bush" || key === "berry_bush") {
    const [canvas, ctx] = makeCanvas(28, 24);
    px(ctx, 3, 6, 22, 14, "#0f172a");
    px(ctx, 4, 7, 20, 12, "#14532d");
    px(ctx, 6, 4, 16, 10, "#16a34a");
    px(ctx, 8, 6, 8, 4, "#4ade80");
    px(ctx, 18, 9, 4, 4, "#22c55e");
    if (key === "berry_bush") {
      px(ctx, 8, 10, 3, 3, "#ef4444");
      px(ctx, 16, 8, 3, 3, "#38bdf8");
      px(ctx, 13, 14, 3, 3, "#facc15");
    }
    return canvas;
  }

  if (key === "coral") {
    const [canvas, ctx] = makeCanvas(28, 28);
    px(ctx, 11, 18, 6, 8, "#be185d");
    px(ctx, 6, 10, 5, 10, "#ec4899");
    px(ctx, 17, 8, 5, 12, "#f43f5e");
    px(ctx, 11, 6, 6, 14, "#fb7185");
    px(ctx, 7, 10, 3, 3, "#fbcfe8");
    px(ctx, 18, 8, 3, 3, "#fecdd3");
    return canvas;
  }

  if (key === "kelp") {
    const [canvas, ctx] = makeCanvas(24, 32);
    px(ctx, 7, 6, 4, 24, "#065f46");
    px(ctx, 13, 4, 4, 26, "#059669");
    px(ctx, 5, 10, 3, 6, "#34d399");
    px(ctx, 16, 12, 3, 6, "#10b981");
    px(ctx, 9, 18, 4, 4, "#34d399");
    return canvas;
  }

  if (key === "sunken_chest") {
    const [canvas, ctx] = makeCanvas(28, 24);
    px(ctx, 4, 6, 20, 14, "#0f172a");
    px(ctx, 5, 7, 18, 5, "#b45309");
    px(ctx, 5, 12, 18, 7, "#78350f");
    px(ctx, 5, 11, 18, 2, "#facc15");
    px(ctx, 12, 10, 4, 5, "#fef08a");
    return canvas;
  }

  if (key === "dynamax_den" || key === "dynamax_den_rare") {
    const [canvas, ctx] = makeCanvas(36, 26);
    const glow = key === "dynamax_den_rare" ? "#a855f7" : "#f43f5e";
    const core = key === "dynamax_den_rare" ? "#e9d5ff" : "#fecdd3";
    px(ctx, 3, 8, 30, 14, "#0f172a");
    px(ctx, 5, 10, 26, 10, "#334155");
    px(ctx, 8, 7, 20, 6, "#475569");
    // Glowing fissure center
    px(ctx, 10, 12, 16, 6, glow);
    px(ctx, 14, 13, 8, 4, core);
    return canvas;
  }

  if (key === "crystal_cluster") {
    const [canvas, ctx] = makeCanvas(28, 28);
    px(ctx, 5, 14, 18, 12, "#1e293b");
    px(ctx, 8, 6, 6, 16, "#4f46e5");
    px(ctx, 14, 9, 6, 13, "#6366f1");
    px(ctx, 10, 8, 3, 8, "#a5b4fc");
    return canvas;
  }

  if (key === "rock") {
    const [canvas, ctx] = makeCanvas(28, 24);
    px(ctx, 4, 8, 20, 12, "#1e293b");
    px(ctx, 5, 9, 18, 10, "#64748b");
    px(ctx, 7, 10, 10, 4, "#94a3b8");
    return canvas;
  }

  if (key === "mailbox") {
    const [canvas, ctx] = makeCanvas(20, 26);
    px(ctx, 8, 12, 4, 12, "#475569");
    px(ctx, 4, 4, 12, 10, "#0f172a");
    px(ctx, 5, 5, 10, 8, "#dc2626");
    px(ctx, 6, 6, 8, 2, "#fca5a5");
    return canvas;
  }

  if (key === "signpost") {
    const [canvas, ctx] = makeCanvas(24, 26);
    px(ctx, 10, 14, 4, 10, "#78350f");
    px(ctx, 3, 4, 18, 12, "#451a03");
    px(ctx, 4, 5, 16, 10, "#b45309");
    px(ctx, 6, 7, 12, 2, "#fef3c7");
    px(ctx, 6, 11, 9, 2, "#fde68a");
    return canvas;
  }

  // Fallback pixel flower patch
  const [canvas, ctx] = makeCanvas(18, 18);
  const c = hexFromNumber(opts?.color, "#f43f5e");
  px(ctx, 3, 4, 5, 5, c);
  px(ctx, 5, 6, 2, 2, "#fef08a");
  px(ctx, 10, 9, 5, 5, c);
  px(ctx, 12, 11, 2, 2, "#fef08a");
  return canvas;
}

export function getPixelSprite(
  category: SpriteCategory,
  key: string,
  options?: CharacterSpriteOptions & BuildingSpriteOptions & EnvironmentSpriteOptions
): HTMLCanvasElement | HTMLImageElement | null {
  if (!isBrowser()) return null;

  const override = tryLoadOverride(category, key);
  if (override) return override;

  let cacheKey = `${category}:${key}`;
  if (category === "characters") {
    const dir = options?.dir ?? "down";
    const frame = (options?.frame ?? 0) % 3;
    const mode = options?.mode ?? "walk";
    const tr = options?.trainer
      ? `${options.trainer.skin}|${options.trainer.hairColor}|${options.trainer.outfit}|${options.trainer.hat}|${options.trainer.shoes}`
      : `${options?.shirtColor ?? ""}|${options?.hairColor ?? ""}|${options?.hatColor ?? ""}`;
    cacheKey = `char:${key}:${dir}:${frame}:${mode}:${tr}`;
  } else if (category === "buildings") {
    cacheKey = `bld:${key}:${options?.roofColor ?? ""}:${options?.wallColor ?? ""}`;
  } else if (category === "environment") {
    cacheKey = `env:${key}:${options?.color ?? ""}`;
  }

  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  let generated: HTMLCanvasElement;
  if (category === "characters") {
    generated = drawCharacterCanvas(key, options);
  } else if (category === "buildings") {
    generated = drawBuildingCanvas(key, options);
  } else {
    generated = drawEnvironmentCanvas(key, options);
  }

  spriteCache.set(cacheKey, generated);
  return generated;
}
