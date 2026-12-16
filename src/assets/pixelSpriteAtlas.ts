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

function drawPlayerProtagonistCanvas(
  tr: TrainerCustomization,
  dir: SpriteDirection,
  frame: number,
  mode: TraversalMode
): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(32, 40);

  const skin = tr.skin || "#f8d5b0";
  const skinDark = adjustHex(skin, -26);
  const skinLight = adjustHex(skin, 14);
  const hair = tr.hairColor || "#18181b";
  const hairLight = adjustHex(hair, 32);
  const hairDark = adjustHex(hair, -28);
  const outfit = tr.outfit || "#dc2626";
  const outfitLight = adjustHex(outfit, 26);
  const outfitDark = adjustHex(outfit, -34);
  const accent = tr.accentColor || "#f8fafc";
  const accentDark = adjustHex(accent, -26);
  const pants = tr.pantsColor || "#1e3a8a";
  const pantsDark = adjustHex(pants, -26);
  const shoes = tr.shoes || "#dc2626";
  const shoesDark = adjustHex(shoes, -30);
  const hatColor =
    tr.hatColor ||
    (tr.hat === "crown"
      ? "#facc15"
      : tr.hat === "straw_hat" || tr.hat === "sunhat"
      ? "#fde047"
      : tr.hat === "leaf_hat" || tr.hat === "beanie" || tr.hat === "visor"
      ? "#f8fafc"
      : "#dc2626");
  const hatLight = adjustHex(hatColor, 26);
  const hatDark = adjustHex(hatColor, -34);
  const eyeColor = tr.eyeColor || "#1e293b";
  const style = tr.outfitStyle || "kanto_vest";
  const hairStyle = tr.hairStyle || "spiky";
  const hat = tr.hat || "red_cap";
  const bag = tr.bag || "backpack";
  const accessory = tr.accessory || "none";

  const outline = "#111827";
  const stepLeft = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const stepRight = -stepLeft;
  const bob = frame === 0 ? 0 : -1;

  // 1. Optional Surf Mount underneath
  if (mode === "surf") {
    px(ctx, 5, 29, 22, 8, "#0369a1");
    px(ctx, 7, 27, 18, 4, "#38bdf8");
    px(ctx, 3, 31, 5, 4, "#0ea5e9");
    px(ctx, 24, 31, 5, 4, "#0ea5e9");
    px(ctx, 9, 28, 14, 2, "#e0f2fe");
  }

  // 2. Flowing Cape behind body
  if (accessory === "cape") {
    px(ctx, 7, 18 + bob, 18, 14, outline);
    px(ctx, 8, 19 + bob, 16, 12, adjustHex(accent, -18));
    px(ctx, 9, 20 + bob, 14, 10, accent);
    px(ctx, 10, 29 + bob, 12, 2, adjustHex(accent, -36));
  }

  // 3. Back Hair Layer (Long / Ponytail / Twin-Tails / Braid) behind torso when facing down/side
  if (dir !== "up") {
    if (hairStyle === "long") {
      px(ctx, 7, 11 + bob, 18, 13, outline);
      px(ctx, 8, 12 + bob, 16, 11, hairDark);
      px(ctx, 9, 13 + bob, 14, 9, hair);
    } else if (hairStyle === "twin_tails") {
      px(ctx, 4, 11 + bob, 5, 11, outline);
      px(ctx, 5, 12 + bob, 3, 9, hair);
      px(ctx, 5, 13 + bob, 2, 3, hairLight);
      px(ctx, 23, 11 + bob, 5, 11, outline);
      px(ctx, 24, 12 + bob, 3, 9, hair);
      px(ctx, 25, 13 + bob, 2, 3, hairLight);
    } else if (hairStyle === "ponytail") {
      if (dir === "left") {
        px(ctx, 21, 9 + bob, 6, 10, outline);
        px(ctx, 22, 10 + bob, 4, 8, hair);
        px(ctx, 23, 11 + bob, 2, 4, hairLight);
      } else if (dir === "right") {
        px(ctx, 5, 9 + bob, 6, 10, outline);
        px(ctx, 6, 10 + bob, 4, 8, hair);
        px(ctx, 7, 11 + bob, 2, 4, hairLight);
      } else {
        px(ctx, 20, 12 + bob, 5, 8, outline);
        px(ctx, 21, 13 + bob, 3, 6, hair);
      }
    } else if (hairStyle === "side_swept") {
      if (dir === "down") {
        px(ctx, 21, 9 + bob, 5, 7, outline);
        px(ctx, 22, 10 + bob, 3, 5, hair);
        px(ctx, 22, 10 + bob, 2, 2, hairLight);
      }
    } else if (hairStyle === "braid") {
      px(ctx, 19, 13 + bob, 4, 11, outline);
      px(ctx, 20, 14 + bob, 2, 9, hair);
      px(ctx, 20, 16 + bob, 2, 1, hairLight);
      px(ctx, 20, 19 + bob, 2, 1, hairLight);
    }
  }

  // 4. Backpack visible behind shoulders when facing down/side
  if (bag === "backpack" && dir !== "up") {
    if (dir === "left") {
      px(ctx, 20, 18 + bob, 5, 9, outline);
      px(ctx, 21, 19 + bob, 3, 7, "#334155");
      px(ctx, 21, 20 + bob, 3, 2, accent);
    } else if (dir === "right") {
      px(ctx, 7, 18 + bob, 5, 9, outline);
      px(ctx, 8, 19 + bob, 3, 7, "#334155");
      px(ctx, 8, 20 + bob, 3, 2, accent);
    } else {
      // Shoulder strap peek
      px(ctx, 8, 18 + bob, 2, 8, "#334155");
      px(ctx, 22, 18 + bob, 2, 8, "#334155");
    }
  }

  // 5. Legs & Shoes (when not surfing)
  if (mode !== "surf") {
    const legY = 27;
    if (style === "tunic_skirt") {
      // Pleated Skirt
      px(ctx, 8, 25 + bob, 16, 5, outline);
      px(ctx, 9, 26 + bob, 14, 3, pants);
      px(ctx, 12, 26 + bob, 1, 3, pantsDark);
      px(ctx, 19, 26 + bob, 1, 3, pantsDark);
      // Legs below skirt
      px(ctx, 10, 30 + stepLeft, 4, 4, outline);
      px(ctx, 11, 30 + stepLeft, 2, 3, skin);
      px(ctx, 18, 30 + stepRight, 4, 4, outline);
      px(ctx, 19, 30 + stepRight, 2, 3, skin);
      // Sneakers/Boots
      px(ctx, 9, 33 + stepLeft, 6, 5, outline);
      px(ctx, 10, 34 + stepLeft, 4, 3, shoes);
      px(ctx, 10, 36 + stepLeft, 4, 1, "#f8fafc");
      px(ctx, 17, 33 + stepRight, 6, 5, outline);
      px(ctx, 18, 34 + stepRight, 4, 3, shoes);
      px(ctx, 18, 36 + stepRight, 4, 1, "#f8fafc");
    } else if (style === "kimono") {
      // Full robe bottom
      px(ctx, 8, 25 + bob, 16, 9, outline);
      px(ctx, 9, 26 + bob, 14, 7, outfit);
      px(ctx, 15, 26 + bob, 2, 7, outfitDark);
      px(ctx, 10, 33 + stepLeft, 5, 4, outline);
      px(ctx, 11, 34 + stepLeft, 3, 2, shoes);
      px(ctx, 17, 33 + stepRight, 5, 4, outline);
      px(ctx, 18, 34 + stepRight, 3, 2, shoes);
    } else {
      // Standard Trainer Trousers / Shorts
      px(ctx, 9, legY + stepLeft, 6, 6, outline);
      px(ctx, 10, legY + stepLeft, 4, 5, pants);
      px(ctx, 10, legY + stepLeft, 1, 5, pantsDark);

      px(ctx, 17, legY + stepRight, 6, 6, outline);
      px(ctx, 18, legY + stepRight, 4, 5, pants);
      px(ctx, 21, legY + stepRight, 1, 5, pantsDark);

      // Detailed Sneakers with white sole
      px(ctx, 9, 33 + stepLeft, 6, 5, outline);
      px(ctx, 10, 34 + stepLeft, 4, 2, shoes);
      px(ctx, 10, 36 + stepLeft, 4, 1, "#f8fafc");
      px(ctx, 11, 34 + stepLeft, 2, 1, shoesDark);

      px(ctx, 17, 33 + stepRight, 6, 5, outline);
      px(ctx, 18, 34 + stepRight, 4, 2, shoes);
      px(ctx, 18, 36 + stepRight, 4, 1, "#f8fafc");
      px(ctx, 19, 34 + stepRight, 2, 1, shoesDark);
    }
  }

  // 6. Torso & Outfit Styling
  const bodyY = 17 + bob;
  px(ctx, 8, bodyY, 16, 11, outline);
  px(ctx, 9, bodyY + 1, 14, 9, outfit);
  px(ctx, 9, bodyY + 1, 2, 9, outfitDark);
  px(ctx, 21, bodyY + 1, 2, 9, outfitDark);
  px(ctx, 11, bodyY + 1, 10, 2, outfitLight);

  if (style === "kanto_vest") {
    // Classic Red/Kanto open vest with white collar & inner tee
    px(ctx, 13, bodyY + 1, 6, 9, accent);
    px(ctx, 14, bodyY + 1, 4, 2, accentDark);
    // White collar trim
    px(ctx, 11, bodyY + 1, 2, 2, accent);
    px(ctx, 19, bodyY + 1, 2, 2, accent);
    // Belt buckle
    px(ctx, 9, bodyY + 9, 14, 1, "#1e293b");
    px(ctx, 15, bodyY + 9, 2, 1, "#facc15");
  } else if (style === "indigo_jacket") {
    // Iconic Ash-style jacket with crisp collar, white trim & gold buttons
    px(ctx, 13, bodyY + 1, 6, 8, "#1e293b");
    px(ctx, 11, bodyY + 1, 2, 3, accent);
    px(ctx, 19, bodyY + 1, 2, 3, accent);
    px(ctx, 12, bodyY + 5, 1, 1, "#facc15");
    px(ctx, 19, bodyY + 5, 1, 1, "#facc15");
    px(ctx, 9, bodyY + 8, 14, 2, accent);
  } else if (style === "hoodie") {
    // Zip hoodie with hood collar, zipper & kangaroo pocket
    px(ctx, 15, bodyY + 1, 2, 9, accent);
    px(ctx, 11, bodyY + 1, 10, 2, outfitDark);
    px(ctx, 11, bodyY + 6, 10, 3, outfitDark);
  } else if (style === "tunic_skirt") {
    // Stylish top with waist sash
    px(ctx, 12, bodyY + 1, 8, 2, accent);
    px(ctx, 9, bodyY + 8, 14, 2, accent);
  } else if (style === "academy_blazer") {
    // Paldea / Contest Blazer with crisp shirt & tie
    px(ctx, 13, bodyY + 1, 6, 8, "#f8fafc");
    px(ctx, 15, bodyY + 2, 2, 6, accent);
    px(ctx, 10, bodyY + 3, 2, 2, "#facc15"); // Crest badge
  } else if (style === "lab_coat" || style === "ranger_coat") {
    const coatCol = style === "lab_coat" ? "#f8fafc" : outfit;
    const innerCol = style === "lab_coat" ? outfit : accent;
    px(ctx, 9, bodyY + 1, 14, 10, coatCol);
    px(ctx, 13, bodyY + 1, 6, 7, innerCol);
    px(ctx, 12, bodyY + 1, 1, 9, adjustHex(coatCol, -25));
    px(ctx, 19, bodyY + 1, 1, 9, adjustHex(coatCol, -25));
  } else if (style === "kimono") {
    // Crossed lapel + Obi sash
    px(ctx, 12, bodyY + 1, 3, 4, accent);
    px(ctx, 16, bodyY + 2, 3, 3, accent);
    px(ctx, 9, bodyY + 6, 14, 3, accent);
    px(ctx, 14, bodyY + 6, 4, 3, "#facc15");
  } else if (style === "ace_trench") {
    // High-collar Ace Trainer / Blue coat
    px(ctx, 10, bodyY, 12, 2, outfitLight);
    px(ctx, 14, bodyY + 2, 4, 8, accent);
    px(ctx, 10, bodyY + 7, 12, 1, "#facc15");
  } else if (style === "athletic_jersey") {
    // Sporty stripe & collar
    px(ctx, 9, bodyY + 4, 14, 2, accent);
    px(ctx, 14, bodyY + 1, 4, 2, accentDark);
  }

  // Accessories on torso
  if (accessory === "suspenders" && dir !== "up") {
    px(ctx, 11, bodyY + 1, 2, 9, accent);
    px(ctx, 19, bodyY + 1, 2, 9, accent);
  }
  if (accessory === "pendant" && dir !== "up") {
    px(ctx, 15, bodyY + 2, 2, 3, "#38bdf8");
    px(ctx, 15, bodyY + 3, 2, 1, "#bae6fd");
  }
  if (accessory === "scarf") {
    px(ctx, 9, bodyY, 14, 3, accent);
    px(ctx, 10, bodyY + 2, 12, 1, accentDark);
    if (dir === "down") {
      px(ctx, 18, bodyY + 2, 3, 5, accent);
    }
  }

  // Bags (Front/Cross-body straps, Waist Pack, Ball Belt, Back Pack on Up)
  if (bag === "satchel") {
    if (dir === "down") {
      px(ctx, 10, bodyY + 1, 2, 2, "#92400e");
      px(ctx, 12, bodyY + 3, 2, 2, "#92400e");
      px(ctx, 14, bodyY + 5, 2, 2, "#92400e");
      px(ctx, 16, bodyY + 7, 2, 2, "#92400e");
      px(ctx, 18, bodyY + 8, 4, 4, "#b45309");
      px(ctx, 19, bodyY + 9, 2, 1, "#facc15");
    } else if (dir === "up") {
      px(ctx, 19, bodyY + 6, 5, 5, "#b45309");
    }
  } else if (bag === "waist_pack") {
    px(ctx, 11, bodyY + 8, 10, 3, "#facc15");
    px(ctx, 14, bodyY + 9, 4, 1, "#1e293b");
  } else if (bag === "pokeball_belt") {
    px(ctx, 9, bodyY + 8, 14, 2, "#1e293b");
    px(ctx, 11, bodyY + 8, 2, 2, "#ef4444");
    px(ctx, 15, bodyY + 8, 2, 2, "#ef4444");
    px(ctx, 19, bodyY + 8, 2, 2, "#ef4444");
  } else if (bag === "duffel" && dir === "up") {
    px(ctx, 8, bodyY + 2, 16, 7, outline);
    px(ctx, 9, bodyY + 3, 14, 5, "#b45309");
    px(ctx, 14, bodyY + 3, 4, 5, "#facc15");
  } else if (bag === "backpack" && dir === "up") {
    px(ctx, 9, bodyY + 1, 14, 10, outline);
    px(ctx, 10, bodyY + 2, 12, 8, "#334155");
    px(ctx, 11, bodyY + 3, 10, 3, accent);
    px(ctx, 14, bodyY + 6, 4, 2, "#facc15");
  }

  // 7. Arms & Hands (with optional Gloves / Mega Ring)
  const sleeveColor =
    style === "lab_coat"
      ? "#f8fafc"
      : style === "kanto_vest"
      ? accent
      : outfit;
  const sleeveDark = adjustHex(sleeveColor, -22);
  const handColor = accessory === "gloves" ? "#15803d" : skin;

  // Left arm
  px(ctx, 5, bodyY + 1 + stepLeft, 4, 8, outline);
  px(ctx, 6, bodyY + 2 + stepLeft, 2, 4, sleeveColor);
  px(ctx, 6, bodyY + 5 + stepLeft, 2, 1, sleeveDark);
  px(ctx, 6, bodyY + 6 + stepLeft, 2, 2, handColor);
  if (accessory === "mega_ring") {
    px(ctx, 6, bodyY + 5 + stepLeft, 2, 1, "#38bdf8");
  }

  // Right arm
  px(ctx, 23, bodyY + 1 + stepRight, 4, 8, outline);
  px(ctx, 24, bodyY + 2 + stepRight, 2, 4, sleeveColor);
  px(ctx, 24, bodyY + 5 + stepRight, 2, 1, sleeveDark);
  px(ctx, 24, bodyY + 6 + stepRight, 2, 2, handColor);

  // 8. Head Silhouette (Crisp rounded FRLG pixel proportions)
  const headY = 4 + bob;
  px(ctx, 9, headY, 14, 1, outline);
  px(ctx, 8, headY + 1, 16, 11, outline);
  px(ctx, 9, headY + 12, 14, 2, outline);

  // Skin fill + soft chin/brow shading
  px(ctx, 9, headY + 2, 14, 10, skin);
  px(ctx, 10, headY + 12, 12, 1, skinDark);
  px(ctx, 10, headY + 2, 12, 2, skinLight);

  // Ears on front/back views
  if (dir === "down" || dir === "up") {
    px(ctx, 7, headY + 7, 2, 3, outline);
    px(ctx, 8, headY + 8, 1, 2, skinDark);
    px(ctx, 23, headY + 7, 2, 3, outline);
    px(ctx, 23, headY + 8, 1, 2, skinDark);
  }

  // 9. Face & Eyes + Hair Front/Side/Back
  if (dir === "up") {
    // Full back of hair
    px(ctx, 9, headY + 1, 14, 11, hair);
    px(ctx, 10, headY + 2, 12, 2, hairLight);
    px(ctx, 10, headY + 10, 12, 2, hairDark);
    if (hairStyle === "long") {
      px(ctx, 8, headY + 10, 16, 10, outline);
      px(ctx, 9, headY + 11, 14, 8, hair);
      px(ctx, 11, headY + 12, 10, 2, hairLight);
    } else if (hairStyle === "ponytail") {
      px(ctx, 13, headY + 9, 6, 10, outline);
      px(ctx, 14, headY + 10, 4, 8, hair);
      px(ctx, 14, headY + 10, 4, 1, accent);
    } else if (hairStyle === "twin_tails") {
      px(ctx, 5, headY + 8, 4, 11, outline);
      px(ctx, 6, headY + 9, 2, 9, hair);
      px(ctx, 23, headY + 8, 4, 11, outline);
      px(ctx, 24, headY + 9, 2, 9, hair);
    } else if (hairStyle === "braid") {
      px(ctx, 14, headY + 10, 4, 11, outline);
      px(ctx, 15, headY + 11, 2, 9, hair);
      px(ctx, 15, headY + 13, 2, 1, hairLight);
      px(ctx, 15, headY + 16, 2, 1, hairLight);
    }
  } else if (dir === "left") {
    // Hair top + back
    px(ctx, 9, headY + 1, 14, 4, hair);
    px(ctx, 16, headY + 4, 7, 8, hair);
    px(ctx, 10, headY + 2, 8, 1, hairLight);
    if (hairStyle === "spiky") {
      px(ctx, 21, headY + 3, 4, 3, hair);
      px(ctx, 22, headY + 6, 3, 2, hair);
    }
    // Side Eye with catchlight
    px(ctx, 10, headY + 7, 3, 3, "#ffffff");
    px(ctx, 10, headY + 7, 2, 3, eyeColor);
    px(ctx, 10, headY + 7, 1, 1, "#ffffff");
    if (tr.cheekMarks) {
      px(ctx, 12, headY + 10, 2, 1, "#78350f");
    }
    if (accessory === "glasses" || accessory === "shades") {
      px(ctx, 9, headY + 7, 5, 3, accessory === "shades" ? "#0f172a" : "#38bdf8");
      px(ctx, 14, headY + 8, 3, 1, "#0f172a");
    }
  } else if (dir === "right") {
    // Hair top + back
    px(ctx, 9, headY + 1, 14, 4, hair);
    px(ctx, 9, headY + 4, 7, 8, hair);
    px(ctx, 14, headY + 2, 8, 1, hairLight);
    if (hairStyle === "spiky") {
      px(ctx, 7, headY + 3, 4, 3, hair);
      px(ctx, 7, headY + 6, 3, 2, hair);
    }
    // Side Eye with catchlight
    px(ctx, 19, headY + 7, 3, 3, "#ffffff");
    px(ctx, 20, headY + 7, 2, 3, eyeColor);
    px(ctx, 21, headY + 7, 1, 1, "#ffffff");
    if (tr.cheekMarks) {
      px(ctx, 18, headY + 10, 2, 1, "#78350f");
    }
    if (accessory === "glasses" || accessory === "shades") {
      px(ctx, 18, headY + 7, 5, 3, accessory === "shades" ? "#0f172a" : "#38bdf8");
      px(ctx, 15, headY + 8, 3, 1, "#0f172a");
    }
  } else {
    // Front Face — Anime/GBA Eyes with white sclera & specular sparkle
    px(ctx, 11, headY + 7, 3, 3, "#ffffff");
    px(ctx, 12, headY + 7, 2, 3, eyeColor);
    px(ctx, 12, headY + 7, 1, 1, "#ffffff");

    px(ctx, 18, headY + 7, 3, 3, "#ffffff");
    px(ctx, 18, headY + 7, 2, 3, eyeColor);
    px(ctx, 19, headY + 7, 1, 1, "#ffffff");

    // Subtle mouth & rosy blush / Ash Z-cheeks
    px(ctx, 15, headY + 11, 2, 1, adjustHex(skin, -45));
    if (tr.cheekMarks) {
      px(ctx, 10, headY + 10, 2, 1, "#78350f");
      px(ctx, 20, headY + 10, 2, 1, "#78350f");
    } else {
      px(ctx, 10, headY + 10, 1, 1, "#f472b6");
      px(ctx, 21, headY + 10, 1, 1, "#f472b6");
    }

    // Front Hair Bangs & Sideburns by style
    px(ctx, 9, headY + 1, 14, 4, hair);
    px(ctx, 11, headY + 2, 10, 1, hairLight);
    if (hairStyle === "spiky") {
      px(ctx, 7, headY + 3, 3, 4, hair);
      px(ctx, 22, headY + 3, 3, 4, hair);
      px(ctx, 10, headY + 5, 2, 2, hair);
      px(ctx, 15, headY + 4, 2, 3, hair);
      px(ctx, 20, headY + 5, 2, 2, hair);
    } else if (hairStyle === "bob") {
      px(ctx, 8, headY + 4, 2, 8, hair);
      px(ctx, 22, headY + 4, 2, 8, hair);
      px(ctx, 11, headY + 5, 10, 1, hair);
    } else if (hairStyle === "parted") {
      px(ctx, 9, headY + 5, 5, 2, hair);
      px(ctx, 18, headY + 5, 5, 2, hair);
      px(ctx, 9, headY + 7, 2, 3, hair);
      px(ctx, 21, headY + 7, 2, 3, hair);
    } else if (hairStyle === "side_swept") {
      px(ctx, 9, headY + 4, 10, 2, hair);
      px(ctx, 9, headY + 6, 3, 4, hair);
      px(ctx, 21, headY + 5, 2, 5, hair);
    } else if (hairStyle === "long" || hairStyle === "ponytail" || hairStyle === "twin_tails" || hairStyle === "braid") {
      px(ctx, 9, headY + 4, 2, 6, hair);
      px(ctx, 21, headY + 4, 2, 6, hair);
      px(ctx, 12, headY + 4, 3, 2, hair);
      px(ctx, 17, headY + 4, 3, 2, hair);
    } else {
      // cap_tuck
      px(ctx, 9, headY + 4, 2, 4, hair);
      px(ctx, 21, headY + 4, 2, 4, hair);
    }

    // Glasses / Cool Shades
    if (accessory === "glasses") {
      px(ctx, 10, headY + 7, 5, 3, "#38bdf8");
      px(ctx, 11, headY + 8, 3, 1, "#e0f2fe");
      px(ctx, 17, headY + 7, 5, 3, "#38bdf8");
      px(ctx, 18, headY + 8, 3, 1, "#e0f2fe");
      px(ctx, 15, headY + 8, 2, 1, "#0f172a");
    } else if (accessory === "shades") {
      px(ctx, 10, headY + 7, 5, 3, "#0f172a");
      px(ctx, 11, headY + 7, 2, 1, "#64748b");
      px(ctx, 17, headY + 7, 5, 3, "#0f172a");
      px(ctx, 18, headY + 7, 2, 1, "#64748b");
      px(ctx, 15, headY + 8, 2, 1, "#0f172a");
    }
  }

  // 10. Signature Hats & Headgear
  if (hat === "red_cap" || hat === "ash_cap") {
    px(ctx, 8, headY - 2, 16, 6, outline);
    px(ctx, 9, headY - 1, 14, 4, hatColor);
    px(ctx, 10, headY - 1, 12, 1, hatLight);
    if (dir === "down") {
      // White front panel (Red / Ash signature)
      px(ctx, 11, headY, 10, 3, "#f8fafc");
      if (hat === "ash_cap") {
        // Iconic Green Indigo League emblem
        px(ctx, 14, headY + 1, 4, 1, "#16a34a");
        px(ctx, 15, headY, 2, 2, "#16a34a");
      } else {
        // Red's half-circle cap badge
        px(ctx, 13, headY + 2, 6, 1, hatColor);
      }
      // Forward visor brim
      px(ctx, 8, headY + 3, 16, 2, hatDark);
      px(ctx, 10, headY + 3, 12, 1, hatColor);
    } else if (dir === "left") {
      px(ctx, 5, headY + 2, 11, 2, outline);
      px(ctx, 6, headY + 3, 9, 1, hatDark);
      px(ctx, 9, headY, 4, 2, "#f8fafc");
    } else if (dir === "right") {
      px(ctx, 16, headY + 2, 11, 2, outline);
      px(ctx, 17, headY + 3, 9, 1, hatDark);
      px(ctx, 19, headY, 4, 2, "#f8fafc");
    }
  } else if (hat === "leaf_hat") {
    // Leaf's iconic white bucket hat with red Poké Ball band
    px(ctx, 7, headY - 2, 18, 5, outline);
    px(ctx, 8, headY - 1, 16, 4, hatColor);
    px(ctx, 5, headY + 2, 22, 3, outline);
    px(ctx, 6, headY + 3, 20, 1, hatColor);
    px(ctx, 8, headY + 1, 16, 2, "#ef4444");
    if (dir === "down") {
      px(ctx, 14, headY + 1, 4, 2, "#f8fafc");
    }
  } else if (hat === "straw_hat" || hat === "sunhat") {
    // Wide-brim straw / sunhat (Yellow / Florian)
    px(ctx, 8, headY - 3, 16, 5, outline);
    px(ctx, 9, headY - 2, 14, 4, hatColor);
    px(ctx, 10, headY - 2, 12, 1, hatLight);
    px(ctx, 4, headY + 1, 24, 3, outline);
    px(ctx, 5, headY + 2, 22, 1, hatColor);
    // Ribbon band
    px(ctx, 9, headY + 1, 14, 1, hat === "straw_hat" ? "#dc2626" : accent);
    if (hat === "straw_hat") {
      px(ctx, 21, headY - 2, 3, 3, "#f8fafc"); // Feather detail
    }
  } else if (hat === "beanie") {
    // Brendan / Dawn / Ruby beanie with emblem
    px(ctx, 8, headY - 2, 16, 6, outline);
    px(ctx, 9, headY - 1, 14, 4, hatColor);
    px(ctx, 10, headY - 1, 12, 1, hatLight);
    px(ctx, 8, headY + 2, 16, 2, accent);
    if (dir === "down") {
      px(ctx, 14, headY, 4, 2, accent);
    }
  } else if (hat === "bandana") {
    // May's iconic bandana with side knots
    px(ctx, 8, headY - 1, 16, 5, outline);
    px(ctx, 9, headY, 14, 3, hatColor);
    px(ctx, 13, headY + 1, 6, 1, "#f8fafc");
    px(ctx, 5, headY + 1, 3, 3, hatColor);
    px(ctx, 24, headY + 1, 3, 3, hatColor);
  } else if (hat === "beret") {
    // Serena's tilted Kalos beret
    px(ctx, 6, headY - 3, 18, 6, outline);
    px(ctx, 7, headY - 2, 16, 4, hatColor);
    px(ctx, 9, headY - 2, 11, 1, hatLight);
    px(ctx, 14, headY - 4, 2, 2, hatDark);
  } else if (hat === "visor") {
    // Sports visor (Crystal / Ace)
    px(ctx, 8, headY + 1, 16, 3, outline);
    px(ctx, 9, headY + 2, 14, 1, hatColor);
    if (dir === "down") {
      px(ctx, 8, headY + 3, 16, 2, accent);
    }
  } else if (hat === "goggles_cap") {
    // Gold's cap + perched aviator goggles
    px(ctx, 8, headY - 2, 16, 6, outline);
    px(ctx, 9, headY - 1, 14, 4, hatColor);
    px(ctx, 10, headY + 1, 5, 3, "#0f172a");
    px(ctx, 11, headY + 2, 3, 1, "#38bdf8");
    px(ctx, 17, headY + 1, 5, 3, "#0f172a");
    px(ctx, 18, headY + 2, 3, 1, "#38bdf8");
    px(ctx, 15, headY + 2, 2, 1, "#facc15");
  } else if (hat === "ribbon") {
    // Cute twin-loop hair ribbon (Liko / Contest)
    px(ctx, 10, headY - 2, 5, 3, outline);
    px(ctx, 11, headY - 1, 3, 2, hatColor);
    px(ctx, 17, headY - 2, 5, 3, outline);
    px(ctx, 18, headY - 1, 3, 2, hatColor);
    px(ctx, 15, headY - 1, 2, 2, "#f8fafc");
  } else if (hat === "headphones") {
    px(ctx, 8, headY - 2, 16, 2, "#334155");
    px(ctx, 6, headY + 5, 3, 5, outline);
    px(ctx, 7, headY + 6, 2, 3, hatColor);
    px(ctx, 23, headY + 5, 3, 5, outline);
    px(ctx, 23, headY + 6, 2, 3, hatColor);
  } else if (hat === "crown") {
    // Champion Gold Crown with ruby/sapphire jewels
    px(ctx, 9, headY - 3, 14, 5, outline);
    px(ctx, 10, headY - 1, 12, 3, "#facc15");
    px(ctx, 10, headY - 2, 2, 2, "#fef08a");
    px(ctx, 15, headY - 3, 2, 3, "#fef08a");
    px(ctx, 20, headY - 2, 2, 2, "#fef08a");
    px(ctx, 15, headY, 2, 1, "#ef4444");
    px(ctx, 11, headY, 1, 1, "#38bdf8");
    px(ctx, 20, headY, 1, 1, "#38bdf8");
  }

  // 11. Dive visor & bubbles
  if (mode === "dive") {
    px(ctx, 9, headY + 6, 14, 5, "#0284c7");
    px(ctx, 10, headY + 7, 12, 3, "#7dd3fc");
    px(ctx, 25, 5, 3, 3, "#e0f2fe");
    px(ctx, 27, 1, 2, 2, "#bae6fd");
  }

  return canvas;
}

function drawCharacterCanvas(key: string, opts?: CharacterSpriteOptions): HTMLCanvasElement {
  if (key === "player" && opts?.trainer) {
    return drawPlayerProtagonistCanvas(
      opts.trainer,
      opts.dir ?? "down",
      (opts.frame ?? 0) % 3,
      opts.mode ?? "walk"
    );
  }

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
  } else if (key === "hoenn_lab") {
    // Birch's Littleroot Lab: green roof skylight, wide timber eaves, porch railing & glass doors
    px(ctx, 24, 9, 32, 8, "#bbf7d0");
    px(ctx, 26, 11, 28, 4, "#38bdf8");
    px(ctx, 12, 34, 18, 12, "#15803d");
    px(ctx, 14, 36, 14, 8, "#e0f2fe");
    px(ctx, 50, 34, 18, 12, "#15803d");
    px(ctx, 52, 36, 14, 8, "#e0f2fe");
    px(ctx, 33, 39, 14, 21, "#0f172a");
    px(ctx, 35, 41, 4, 19, "#7dd3fc");
    px(ctx, 41, 41, 4, 19, "#7dd3fc");
    px(ctx, 10, 56, 22, 4, "#92400e");
    px(ctx, 48, 56, 22, 4, "#92400e");
  } else if (key === "hoenn_house") {
    // Cozy Hoenn 2-story cottage with attic dormer, wooden porch & flower planters
    px(ctx, 31, 9, 18, 13, "#0f172a");
    px(ctx, 33, 11, 14, 10, wall);
    px(ctx, 36, 13, 8, 6, "#7dd3fc");
    px(ctx, 14, 35, 14, 11, "#78350f");
    px(ctx, 16, 37, 10, 7, "#bae6fd");
    px(ctx, 52, 35, 14, 11, "#78350f");
    px(ctx, 54, 37, 10, 7, "#bae6fd");
    px(ctx, 14, 46, 14, 3, "#16a34a");
    px(ctx, 16, 46, 3, 2, "#f43f5e");
    px(ctx, 22, 46, 3, 2, "#facc15");
    px(ctx, 34, 40, 12, 20, "#451a03");
    px(ctx, 36, 42, 8, 18, "#b45309");
    px(ctx, 42, 50, 2, 2, "#facc15");
  } else if (key === "sinnoh_house") {
    // Northern Sinnoh brick-trim chalet with pitched gable & snow-ready stone chimney
    px(ctx, 56, 1, 8, 10, "#475569");
    px(ctx, 57, 2, 6, 3, "#cbd5e1");
    px(ctx, 10, 29, 60, 4, "#475569");
    px(ctx, 10, 49, 60, 11, "#94a3b8");
    px(ctx, 14, 35, 14, 11, "#1e293b");
    px(ctx, 16, 37, 10, 7, "#93c5fd");
    px(ctx, 52, 35, 14, 11, "#1e293b");
    px(ctx, 54, 37, 10, 7, "#93c5fd");
    px(ctx, 34, 39, 12, 21, "#1e293b");
    px(ctx, 36, 41, 8, 19, "#78350f");
    px(ctx, 37, 44, 6, 4, "#bae6fd");
  } else if (key === "unova_lab") {
    // Juniper's sleek modern Unova glass dome laboratory
    px(ctx, 26, 2, 28, 12, "#0f172a");
    px(ctx, 28, 4, 24, 10, "#38bdf8");
    px(ctx, 32, 6, 16, 4, "#e0f2fe");
    px(ctx, 12, 33, 20, 14, "#0f172a");
    px(ctx, 14, 35, 16, 10, "#7dd3fc");
    px(ctx, 48, 33, 20, 14, "#0f172a");
    px(ctx, 50, 35, 16, 10, "#7dd3fc");
    px(ctx, 34, 37, 12, 23, "#1e293b");
    px(ctx, 36, 39, 8, 21, "#0ea5e9");
    px(ctx, 10, 52, 60, 3, "#10b981");
  } else if (key === "unova_house") {
    // Modern Unova siding home with striped awning & bay window
    px(ctx, 12, 31, 56, 5, "#dc2626");
    for (let ax = 14; ax < 66; ax += 8) {
      px(ctx, ax, 31, 4, 5, "#f8fafc");
    }
    px(ctx, 14, 38, 18, 11, "#1e293b");
    px(ctx, 16, 40, 14, 7, "#bae6fd");
    px(ctx, 50, 38, 14, 11, "#1e293b");
    px(ctx, 52, 40, 10, 7, "#bae6fd");
    px(ctx, 35, 40, 10, 20, "#334155");
    px(ctx, 37, 42, 6, 18, "#f8fafc");
  } else if (key === "kalos_townhouse") {
    // Parisian mansard slate townhouse with wrought-iron balcony & pastel flower boxes
    px(ctx, 12, 10, 14, 10, "#1e293b");
    px(ctx, 14, 12, 10, 6, "#fef08a");
    px(ctx, 54, 10, 14, 10, "#1e293b");
    px(ctx, 56, 12, 10, 6, "#fef08a");
    // Balcony rail
    px(ctx, 12, 31, 56, 3, "#1e293b");
    px(ctx, 15, 36, 14, 12, "#0f172a");
    px(ctx, 17, 38, 10, 8, "#e0f2fe");
    px(ctx, 15, 48, 14, 4, "#f472b6");
    px(ctx, 51, 36, 14, 12, "#0f172a");
    px(ctx, 53, 38, 10, 8, "#e0f2fe");
    px(ctx, 51, 48, 14, 4, "#f472b6");
    // Arched Parisian entry
    px(ctx, 33, 38, 14, 22, "#1e293b");
    px(ctx, 35, 40, 10, 20, "#7c2d12");
    px(ctx, 37, 42, 6, 6, "#fde68a");
  } else if (key === "alola_hut") {
    // Hawaiian thatched timber stilt bungalow with woven roof fringe & tropical lanai
    px(ctx, 4, 6, 72, 22, "#78350f");
    px(ctx, 6, 8, 68, 16, roof);
    for (let rx = 8; rx < 72; rx += 5) {
      px(ctx, rx, 22, 3, 5, roofDark);
    }
    // Bamboo stilts & lanai deck
    px(ctx, 10, 52, 60, 8, "#78350f");
    px(ctx, 12, 29, 4, 31, "#92400e");
    px(ctx, 64, 29, 4, 31, "#92400e");
    px(ctx, 18, 35, 14, 11, "#451a03");
    px(ctx, 20, 37, 10, 7, "#fef08a");
    px(ctx, 48, 35, 14, 11, "#451a03");
    px(ctx, 50, 37, 10, 7, "#fef08a");
    px(ctx, 34, 38, 12, 22, "#451a03");
    px(ctx, 36, 40, 8, 20, "#b45309");
  } else if (key === "galar_cottage") {
    // Classic British brick cottage with twin stone chimneys & mullioned garden windows
    px(ctx, 13, 1, 7, 9, "#7f1d1d");
    px(ctx, 60, 1, 7, 9, "#7f1d1d");
    // Brick masonry courses
    for (let by = 32; by < 58; by += 6) {
      px(ctx, 10, by, 60, 1, wallDark);
    }
    px(ctx, 14, 35, 16, 12, "#f8fafc");
    px(ctx, 16, 37, 5, 8, "#38bdf8");
    px(ctx, 23, 37, 5, 8, "#38bdf8");
    px(ctx, 50, 35, 16, 12, "#f8fafc");
    px(ctx, 52, 37, 5, 8, "#38bdf8");
    px(ctx, 59, 37, 5, 8, "#38bdf8");
    // Arched cottage door
    px(ctx, 34, 39, 12, 21, "#1e293b");
    px(ctx, 36, 41, 8, 19, "#14532d");
    px(ctx, 41, 50, 2, 2, "#facc15");
  } else if (key === "galar_stadium") {
    // Grand domed Galar Pokémon Gym Stadium with Poké Ball crest & floodlights
    px(ctx, 4, 10, 72, 18, "#1e293b");
    px(ctx, 8, 6, 64, 16, "#f8fafc");
    px(ctx, 12, 8, 56, 6, roof);
    px(ctx, 34, 10, 12, 12, "#ffffff");
    px(ctx, 35, 11, 10, 5, roof);
    px(ctx, 34, 16, 12, 2, "#0f172a");
    // Floodlight towers
    px(ctx, 6, 2, 5, 8, "#facc15");
    px(ctx, 69, 2, 5, 8, "#facc15");
    // Stadium entry gate
    px(ctx, 14, 34, 14, 16, "#334155");
    px(ctx, 52, 34, 14, 16, "#334155");
    px(ctx, 30, 37, 20, 23, "#0f172a");
    px(ctx, 33, 40, 14, 20, "#38bdf8");
  } else if (key === "paldea_villa") {
    // Mediterranean Iberian white-stucco villa with terracotta barrel roof & archway
    for (let rx = 9; rx < 70; rx += 6) {
      px(ctx, rx, 9, 4, 15, roofLight);
      px(ctx, rx + 2, 11, 2, 13, roofDark);
    }
    px(ctx, 14, 35, 14, 12, "#9a3412");
    px(ctx, 16, 37, 10, 8, "#7dd3fc");
    px(ctx, 52, 35, 14, 12, "#9a3412");
    px(ctx, 54, 37, 10, 8, "#7dd3fc");
    // Terracotta arch doorway & tile trim
    px(ctx, 32, 37, 16, 23, "#c2410c");
    px(ctx, 35, 40, 10, 20, "#431407");
    px(ctx, 10, 56, 60, 4, "#fb923c");
  } else if (key === "paldea_lighthouse") {
    // Tall coastal Cabo Poco red-and-white lighthouse with glowing lantern room
    px(ctx, 24, 14, 32, 48, "#0f172a");
    px(ctx, 26, 16, 28, 44, "#f8fafc");
    px(ctx, 26, 22, 28, 8, "#dc2626");
    px(ctx, 26, 38, 28, 8, "#dc2626");
    // Glowing beacon lantern top
    px(ctx, 28, 4, 24, 12, "#0f172a");
    px(ctx, 30, 6, 20, 8, "#fef08a");
    px(ctx, 26, 2, 28, 4, "#dc2626");
    px(ctx, 35, 46, 10, 14, "#1e293b");
    px(ctx, 37, 48, 6, 12, "#38bdf8");
  } else if (key === "johto_pagoda") {
    // Multi-tiered traditional Japanese Sprout Tower wooden pagoda
    px(ctx, 38, 0, 4, 8, "#facc15");
    px(ctx, 18, 8, 44, 8, "#451a03");
    px(ctx, 20, 9, 40, 5, roof);
    px(ctx, 12, 20, 56, 8, "#451a03");
    px(ctx, 14, 21, 52, 5, roof);
    px(ctx, 22, 28, 36, 32, "#78350f");
    px(ctx, 25, 32, 30, 26, "#b45309");
    px(ctx, 34, 42, 12, 18, "#451a03");
    px(ctx, 36, 44, 8, 16, "#fde68a");
  } else if (key === "devon_hq") {
    // Sleek corporate Devon Corporation glass office headquarters
    px(ctx, 8, 4, 64, 58, "#0f172a");
    px(ctx, 10, 6, 60, 54, "#cbd5e1");
    px(ctx, 10, 6, 60, 10, "#1d4ed8");
    for (let wy = 20; wy <= 36; wy += 10) {
      for (let wx = 14; wx <= 56; wx += 14) {
        px(ctx, wx, wy, 10, 7, "#38bdf8");
        px(ctx, wx + 2, wy + 1, 4, 3, "#e0f2fe");
      }
    }
    px(ctx, 32, 46, 16, 14, "#0f172a");
    px(ctx, 34, 48, 12, 12, "#7dd3fc");
  } else if (key === "train_station") {
    // British red-brick railway station with arched clock pediment
    px(ctx, 30, 2, 20, 14, "#0f172a");
    px(ctx, 32, 4, 16, 10, "#f8fafc");
    px(ctx, 38, 6, 4, 6, "#dc2626");
    px(ctx, 12, 34, 16, 12, "#1e293b");
    px(ctx, 14, 36, 12, 8, "#fef08a");
    px(ctx, 52, 34, 16, 12, "#1e293b");
    px(ctx, 54, 36, 12, 8, "#fef08a");
    px(ctx, 31, 36, 18, 24, "#0f172a");
    px(ctx, 33, 38, 14, 22, "#991b1b");
    px(ctx, 36, 42, 8, 18, "#fde68a");
  } else if (key === "olive_mill") {
    // Cortondo Patisserie / Olive Mill building with striped pastry awning
    px(ctx, 10, 30, 60, 6, "#f59e0b");
    for (let ax = 12; ax < 68; ax += 8) {
      px(ctx, ax, 30, 4, 6, "#fef3c7");
    }
    px(ctx, 14, 38, 16, 12, "#78350f");
    px(ctx, 16, 40, 12, 8, "#fde68a");
    px(ctx, 50, 38, 16, 12, "#78350f");
    px(ctx, 52, 40, 12, 8, "#fde68a");
    px(ctx, 34, 40, 12, 20, "#451a03");
    px(ctx, 36, 42, 8, 18, "#65a30d");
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

    if (key === "tree_palm") {
      // Curved tropical Alola/Paldea coastal palm tree with drooping fronds & coconuts
      px(ctx, 18, 22, 6, 24, "#78350f");
      px(ctx, 19, 22, 4, 23, "#b45309");
      px(ctx, 17, 18, 6, 8, "#92400e");
      // Coconuts
      px(ctx, 16, 16, 4, 4, "#451a03");
      px(ctx, 21, 16, 4, 4, "#451a03");
      // Lush spreading palm fronds
      px(ctx, 4, 10, 16, 5, "#15803d");
      px(ctx, 2, 14, 10, 4, "#22c55e");
      px(ctx, 20, 10, 16, 5, "#15803d");
      px(ctx, 28, 14, 10, 4, "#22c55e");
      px(ctx, 10, 5, 20, 6, "#22c55e");
      px(ctx, 14, 3, 12, 4, "#4ade80");
      return canvas;
    }

    if (key === "tree_olive") {
      // Silvery-green Mediterranean Paldea olive tree with gnarled trunk
      px(ctx, 15, 26, 10, 20, "#57534e");
      px(ctx, 17, 26, 6, 19, "#78716c");
      px(ctx, 6, 11, 28, 18, "#365314");
      px(ctx, 8, 9, 24, 16, "#65a30d");
      px(ctx, 11, 7, 18, 10, "#a3e635");
      px(ctx, 12, 16, 3, 3, "#1a2e05");
      px(ctx, 24, 14, 3, 3, "#1a2e05");
      return canvas;
    }

    if (key === "tree_birch") {
      // White-barked birch tree with golden-emerald autumn/spring leaves
      px(ctx, 16, 26, 8, 20, "#cbd5e1");
      px(ctx, 17, 26, 6, 19, "#f8fafc");
      px(ctx, 18, 30, 4, 2, "#334155");
      px(ctx, 17, 36, 3, 2, "#334155");
      px(ctx, 6, 9, 28, 20, "#14532d");
      px(ctx, 8, 7, 24, 18, "#22c55e");
      px(ctx, 11, 6, 16, 10, "#86efac");
      return canvas;
    }

    const leafMain =
      key === "tree_sakura"
        ? "#f472b6"
        : key === "tree_snow"
        ? "#e0f2fe"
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

  // Regional Iconic Town Landmarks
  if (key === "landmark_moving_truck") {
    const [canvas, ctx] = makeCanvas(56, 36);
    // Littleroot Town iconic white cargo moving truck
    px(ctx, 4, 8, 34, 20, "#0f172a");
    px(ctx, 6, 10, 30, 16, "#f8fafc");
    px(ctx, 6, 17, 30, 3, "#dc2626");
    // Cab
    px(ctx, 38, 13, 14, 15, "#0f172a");
    px(ctx, 39, 15, 11, 11, "#e2e8f0");
    px(ctx, 42, 16, 7, 6, "#38bdf8");
    // Wheels
    px(ctx, 10, 25, 8, 8, "#0f172a");
    px(ctx, 12, 27, 4, 4, "#94a3b8");
    px(ctx, 40, 25, 8, 8, "#0f172a");
    px(ctx, 42, 27, 4, 4, "#94a3b8");
    return canvas;
  }

  if (key === "landmark_fountain") {
    const [canvas, ctx] = makeCanvas(44, 40);
    // Kalos ornate stone Poké Ball fountain
    px(ctx, 4, 24, 36, 12, "#475569");
    px(ctx, 6, 25, 32, 9, "#cbd5e1");
    px(ctx, 9, 26, 26, 5, "#38bdf8");
    px(ctx, 18, 14, 8, 14, "#94a3b8");
    px(ctx, 13, 13, 18, 4, "#e2e8f0");
    // Sparkling water jet
    px(ctx, 20, 4, 4, 10, "#7dd3fc");
    px(ctx, 15, 7, 14, 3, "#bae6fd");
    px(ctx, 12, 10, 4, 5, "#38bdf8");
    px(ctx, 28, 10, 4, 5, "#38bdf8");
    return canvas;
  }

  if (key === "landmark_rhyhorn_paddock") {
    const [canvas, ctx] = makeCanvas(48, 36);
    // Vaniville Town sleeping Rhyhorn in fenced paddock
    px(ctx, 2, 22, 44, 4, "#92400e");
    px(ctx, 4, 16, 4, 14, "#78350f");
    px(ctx, 40, 16, 4, 14, "#78350f");
    // Armored grey Rhyhorn silhouette
    px(ctx, 12, 12, 24, 16, "#334155");
    px(ctx, 14, 14, 20, 12, "#64748b");
    px(ctx, 16, 15, 6, 8, "#94a3b8");
    px(ctx, 26, 15, 6, 8, "#94a3b8");
    // Horn
    px(ctx, 35, 11, 5, 6, "#e2e8f0");
    return canvas;
  }

  if (key === "landmark_wooloo_pasture") {
    const [canvas, ctx] = makeCanvas(44, 34);
    // Galar Postwick fluffy Wooloo behind pasture rail
    px(ctx, 10, 10, 22, 16, "#e2e8f0");
    px(ctx, 12, 8, 18, 16, "#f8fafc");
    // Dark head & braids
    px(ctx, 28, 14, 8, 8, "#1e293b");
    px(ctx, 30, 16, 2, 2, "#facc15");
    px(ctx, 26, 12, 4, 4, "#cbd5e1");
    // Legs
    px(ctx, 14, 24, 3, 5, "#1e293b");
    px(ctx, 24, 24, 3, 5, "#1e293b");
    return canvas;
  }

  if (key === "landmark_tiki_torch") {
    const [canvas, ctx] = makeCanvas(22, 36);
    // Alola Iki Town festival bamboo tiki torch
    px(ctx, 9, 14, 4, 20, "#78350f");
    px(ctx, 7, 10, 8, 6, "#b45309");
    px(ctx, 8, 3, 6, 8, "#f97316");
    px(ctx, 9, 5, 4, 5, "#fde047");
    return canvas;
  }

  if (key === "landmark_standing_stone") {
    const [canvas, ctx] = makeCanvas(32, 44);
    // Galar Turffield ancient megalith standing stone
    px(ctx, 6, 6, 20, 34, "#334155");
    px(ctx, 8, 8, 16, 30, "#64748b");
    px(ctx, 10, 10, 6, 24, "#94a3b8");
    // Carved rune glyph
    px(ctx, 13, 16, 6, 2, "#4ade80");
    px(ctx, 15, 18, 2, 8, "#4ade80");
    return canvas;
  }

  if (key === "landmark_mine_cart") {
    const [canvas, ctx] = makeCanvas(36, 28);
    // Sinnoh Oreburgh coal mine cart
    px(ctx, 4, 8, 28, 14, "#1e293b");
    px(ctx, 6, 10, 24, 10, "#475569");
    // Coal mound
    px(ctx, 8, 4, 20, 6, "#0f172a");
    px(ctx, 12, 5, 6, 3, "#334155");
    px(ctx, 8, 22, 6, 5, "#0f172a");
    px(ctx, 22, 22, 6, 5, "#0f172a");
    return canvas;
  }

  if (key === "landmark_streetlamp") {
    const [canvas, ctx] = makeCanvas(20, 42);
    // Kalos/Unova wrought-iron streetlamp
    px(ctx, 8, 12, 4, 28, "#1e293b");
    px(ctx, 6, 36, 8, 4, "#334155");
    px(ctx, 5, 4, 10, 9, "#0f172a");
    px(ctx, 7, 6, 6, 6, "#fef08a");
    return canvas;
  }

  if (key === "landmark_archway") {
    const [canvas, ctx] = makeCanvas(48, 40);
    // Kalos/Alola entrance stone or floral archway
    px(ctx, 4, 10, 8, 28, "#94a3b8");
    px(ctx, 36, 10, 8, 28, "#94a3b8");
    px(ctx, 4, 4, 40, 8, "#cbd5e1");
    px(ctx, 8, 6, 32, 4, "#16a34a");
    px(ctx, 14, 6, 4, 4, "#f472b6");
    px(ctx, 30, 6, 4, 4, "#facc15");
    return canvas;
  }

  if (key === "landmark_giant_olive") {
    const [canvas, ctx] = makeCanvas(34, 34);
    // Paldea Cortondo Gym Test giant rolling olive
    px(ctx, 5, 5, 24, 24, "#14532d");
    px(ctx, 7, 7, 20, 20, "#65a30d");
    px(ctx, 10, 9, 8, 6, "#a3e635");
    px(ctx, 14, 14, 6, 6, "#dc2626");
    return canvas;
  }

  if (key === "landmark_sprout_pillar" || key === "landmark_pier_post") {
    const [canvas, ctx] = makeCanvas(24, 34);
    px(ctx, 7, 6, 10, 26, "#451a03");
    px(ctx, 9, 8, 6, 22, "#92400e");
    px(ctx, 5, 6, 14, 4, key === "landmark_sprout_pillar" ? "#facc15" : "#d6c79c");
    return canvas;
  }

  if (key === "landmark_lighthouse") {
    const [canvas, ctx] = makeCanvas(38, 56);
    px(ctx, 10, 14, 18, 40, "#0f172a");
    px(ctx, 12, 16, 14, 36, "#f8fafc");
    px(ctx, 12, 22, 14, 7, "#dc2626");
    px(ctx, 12, 36, 14, 7, "#dc2626");
    px(ctx, 12, 4, 14, 10, "#fef08a");
    px(ctx, 10, 2, 18, 4, "#dc2626");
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
    const t = options?.trainer;
    const tr = t
      ? [
          t.skin,
          t.hairStyle,
          t.hairColor,
          t.hat,
          t.hatColor ?? "",
          t.outfitStyle ?? "",
          t.outfit,
          t.accentColor ?? "",
          t.pantsColor ?? "",
          t.bag,
          t.shoes,
          t.accessory ?? "",
          t.eyeColor ?? "",
          t.cheekMarks ? "1" : "0",
        ].join("|")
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
