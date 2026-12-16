import { WorldZone } from "@/data/worldMaps";

// Deterministic FNV-1a hash + Mulberry32 PRNG so expanded worlds are identical on SSR & client
function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let a = hashSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ScalePair {
  sx: number;
  sy: number;
}

const EXPANSIVE_KEYWORDS = [
  "forest",
  "shrine",
  "cave",
  "cavern",
  "moon",
  "tunnel",
  "safari",
  "tower",
  "hideout",
  "silph",
  "mansion",
  "power_plant",
  "seafoam",
  "victory",
  "cerulean_cave",
  "ember",
  "berry",
  "pattern",
  "icefall",
  "lost_cave",
  "altering",
  "canyon",
  "ruins",
  "navel",
  "birth",
  "new_island",
  "abyss",
  "trench",
  "depths",
  "reef",
  "wild",
];

function getZoneScale(zone: WorldZone): ScalePair {
  if (zone.type === "interior") {
    return { sx: 1, sy: 1 };
  }
  const idLower = zone.id.toLowerCase();
  const isExpansiveDungeonOrForest =
    zone.type === "cave" ||
    zone.type === "underwater" ||
    zone.biome === "forest" ||
    zone.biome === "cave" ||
    zone.biome === "mountain" ||
    EXPANSIVE_KEYWORDS.some((kw) => idLower.includes(kw));

  if (isExpansiveDungeonOrForest) {
    return { sx: 2.4, sy: 2.5 }; // ~2688 x 1900 (6x explorable area!)
  }
  if (zone.type === "route" || zone.type === "sea") {
    return { sx: 2.2, sy: 2.3 }; // ~2464 x 1748 (5x explorable area!)
  }
  // Towns, Cities, League Plateau
  return { sx: 1.35, sy: 1.35 }; // ~1512 x 1026 (spacious, lively towns)
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: Rect, b: Rect, pad = 0): boolean {
  return (
    a.x - pad < b.x + b.w &&
    a.x + a.w + pad > b.x &&
    a.y - pad < b.y + b.h &&
    a.y + a.h + pad > b.y
  );
}

function pointNearRects(x: number, y: number, rects: Rect[], pad: number): boolean {
  for (const r of rects) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) {
      return true;
    }
  }
  return false;
}

const EXPLORATION_LOOT_POOL: {
  itemId: string;
  label: string;
  qty: number;
  biome?: "forest" | "cave" | "water" | "any";
}[] = [
  { itemId: "great-ball", label: "Great Ball", qty: 2, biome: "any" },
  { itemId: "super-potion", label: "Super Potion", qty: 2, biome: "any" },
  { itemId: "ultra-ball", label: "Ultra Ball", qty: 1, biome: "any" },
  { itemId: "rare-candy", label: "Rare Candy", qty: 1, biome: "any" },
  { itemId: "revive", label: "Revive", qty: 1, biome: "cave" },
  { itemId: "moon-stone", label: "Moon Stone", qty: 1, biome: "cave" },
  { itemId: "leaf-stone", label: "Leaf Stone", qty: 1, biome: "forest" },
  { itemId: "water-stone", label: "Water Stone", qty: 1, biome: "water" },
  { itemId: "hyper-potion", label: "Hyper Potion", qty: 1, biome: "any" },
  { itemId: "poke-ball", label: "Poké Ball", qty: 3, biome: "any" },
];

export function expandOpenWorldZones(
  zones: Record<string, WorldZone>
): Record<string, WorldZone> {
  // Pass 1: Determine scale factors for every zone
  const scales: Record<string, ScalePair> = {};
  for (const [id, z] of Object.entries(zones)) {
    scales[id] = getZoneScale(z);
  }

  const expanded: Record<string, WorldZone> = {};

  // Pass 2: Scale every zone and remap all cross-zone target coordinates
  for (const [id, z] of Object.entries(zones)) {
    const { sx, sy } = scales[id];
    const newW = Math.round(z.width * sx);
    const newH = Math.round(z.height * sy);

    const scaleTarget = (targetZoneId: string, tx: number, ty: number) => {
      const ts = scales[targetZoneId] ?? { sx: 1, sy: 1 };
      const targetOrig = zones[targetZoneId];
      const maxW = targetOrig ? Math.round(targetOrig.width * ts.sx) - 36 : 9999;
      const maxH = targetOrig ? Math.round(targetOrig.height * ts.sy) - 36 : 9999;
      return {
        x: Math.max(36, Math.min(maxW, Math.round(tx * ts.sx))),
        y: Math.max(36, Math.min(maxH, Math.round(ty * ts.sy))),
      };
    };

    // Scale exits (anchor nicely to zone edges so triggers are crisp and easy to walk into)
    const exits = z.exits.map((ex) => {
      const target = scaleTarget(ex.targetZoneId, ex.targetX, ex.targetY);
      const rectW =
        ex.direction === "north" || ex.direction === "south"
          ? Math.max(150, Math.round(ex.rect.w * Math.min(1.4, sx)))
          : Math.max(46, Math.round(ex.rect.w));
      const rectH =
        ex.direction === "east" || ex.direction === "west"
          ? Math.max(130, Math.round(ex.rect.h * Math.min(1.4, sy)))
          : Math.max(46, Math.round(ex.rect.h));

      let rx = Math.round((ex.rect.x + ex.rect.w / 2) * sx - rectW / 2);
      let ry = Math.round((ex.rect.y + ex.rect.h / 2) * sy - rectH / 2);

      if (ex.direction === "north" && ex.rect.y <= 20) ry = 0;
      if (ex.direction === "south" && ex.rect.y + ex.rect.h >= z.height - 20) ry = newH - rectH;
      if (ex.direction === "west" && ex.rect.x <= 20) rx = 0;
      if (ex.direction === "east" && ex.rect.x + ex.rect.w >= z.width - 20) rx = newW - rectW;

      rx = Math.max(0, Math.min(newW - rectW, rx));
      ry = Math.max(0, Math.min(newH - rectH, ry));

      return {
        ...ex,
        rect: { x: rx, y: ry, w: rectW, h: rectH },
        targetX: target.x,
        targetY: target.y,
      };
    });

    // Scale buildings (keep physical building footprint crisp, shift center to scaled coords)
    const buildings = z.buildings.map((b) => {
      const target = scaleTarget(b.targetZoneId, b.targetX, b.targetY);
      const cx = (b.x + b.w / 2) * sx;
      const cy = (b.y + b.h / 2) * sy;
      const bx = Math.round(cx - b.w / 2);
      const by = Math.round(cy - b.h / 2);
      const doorOffX = b.doorRect.x - b.x;
      const doorOffY = b.doorRect.y - b.y;
      return {
        ...b,
        x: bx,
        y: by,
        doorRect: {
          x: bx + doorOffX,
          y: by + doorOffY,
          w: b.doorRect.w,
          h: b.doorRect.h,
        },
        targetX: target.x,
        targetY: target.y,
      };
    });

    // Scale paths & specialty terrain zones
    let paths: Rect[] | undefined = z.paths?.map((p) => ({
      x: Math.round(p.x * sx),
      y: Math.round(p.y * sy),
      w: Math.round(p.w * sx),
      h: Math.round(p.h * sy),
    }));

    const terrainZones = z.terrainZones?.map((tz) => ({
      ...tz,
      x: Math.round(tz.x * sx),
      y: Math.round(tz.y * sy),
      w: Math.round(tz.w * sx),
      h: Math.round(tz.h * sy),
    }));

    const landmarks = z.landmarks?.map((lm) => ({
      ...lm,
      x: Math.round(lm.x * sx),
      y: Math.round(lm.y * sy),
    }));

    // Scale tall grass patches (preserve original proportions nicely)
    const tallGrass: Rect[] = z.tallGrass.map((g) => ({
      x: Math.round(g.x * sx),
      y: Math.round(g.y * sy),
      w: Math.round(g.w * Math.min(1.65, sx)),
      h: Math.round(g.h * Math.min(1.65, sy)),
    }));

    // Scale water ponds
    const waterPonds: Rect[] = z.waterPonds.map((w) => ({
      x: Math.round(w.x * sx),
      y: Math.round(w.y * sy),
      w: Math.round(w.w * sx),
      h: Math.round(w.h * sy),
    }));

    const trees = z.trees.map((t) => ({ x: Math.round(t.x * sx), y: Math.round(t.y * sy) }));
    const rocks = z.rocks.map((r) => ({ x: Math.round(r.x * sx), y: Math.round(r.y * sy) }));
    const bushes = (z.bushes || []).map((b) => ({
      ...b,
      x: Math.round(b.x * sx),
      y: Math.round(b.y * sy),
    }));
    const flowers = (z.flowers || []).map((f) => ({
      ...f,
      x: Math.round(f.x * sx),
      y: Math.round(f.y * sy),
    }));
    const fences = (z.fences || []).map((f) => ({
      x: Math.round(f.x * sx),
      y: Math.round(f.y * sy),
      w: Math.round(f.w * sx),
      h: f.h,
    }));
    const hedges = (z.hedges || []).map((hg) => {
      const isVertical = hg.h > hg.w;
      const newW = isVertical ? Math.max(36, Math.round(hg.w * 1.35)) : Math.round(hg.w * sx);
      const newH = isVertical ? Math.round(hg.h * sy) : Math.max(32, Math.round(hg.h * 1.35));
      const cx = (hg.x + hg.w / 2) * sx;
      const cy = (hg.y + hg.h / 2) * sy;
      return {
        x: isVertical ? Math.round(cx - newW / 2) : Math.round(hg.x * sx),
        y: isVertical ? Math.round(hg.y * sy) : Math.round(cy - newH / 2),
        w: newW,
        h: newH,
      };
    });
    const ledges = (z.ledges || []).map((l) => ({
      x: Math.round(l.x * sx),
      y: Math.round(l.y * sy),
      w: Math.round(l.w * sx),
      h: l.h,
    }));
    const signs = (z.signs || []).map((s) => ({
      ...s,
      x: Math.round(s.x * sx),
      y: Math.round(s.y * sy),
    }));
    const windTurbines = z.windTurbines?.map((wt) => ({
      x: Math.round(wt.x * sx),
      y: Math.round(wt.y * sy),
    }));
    const npcs = z.npcs.map((n) => ({
      ...n,
      x: Math.round(n.x * sx),
      y: Math.round(n.y * sy),
    }));
    const obstacles = z.obstacles?.map((o) => ({
      ...o,
      x: Math.round(o.x * sx),
      y: Math.round(o.y * sy),
    }));
    const staticEncounters = z.staticEncounters?.map((se) => ({
      ...se,
      x: Math.round(se.x * sx),
      y: Math.round(se.y * sy),
    }));
    const dynamaxDens = z.dynamaxDens?.map((d) => ({
      ...d,
      x: Math.round(d.x * sx),
      y: Math.round(d.y * sy),
    }));
    const treasures = (z.treasures || []).map((tr) => ({
      ...tr,
      x: Math.round(tr.x * sx),
      y: Math.round(tr.y * sy),
    }));
    const diveSpots = z.diveSpots?.map((ds) => {
      const target = scaleTarget(ds.targetZoneId, ds.targetX, ds.targetY);
      return {
        ...ds,
        x: Math.round(ds.x * sx),
        y: Math.round(ds.y * sy),
        w: Math.max(96, Math.round(ds.w * Math.min(1.5, sx))),
        h: Math.max(82, Math.round(ds.h * Math.min(1.5, sy))),
        targetX: target.x,
        targetY: target.y,
      };
    });

    // Pass 3: Enrich expanded outdoor / forest / cave / underwater zones with open-world trails, clearings, props & loot
    let roamingCount = z.roamingCount;
    if (z.type !== "interior" && sx > 1.05) {
      const rng = createRng(`openworld_${z.id}`);
      const isLargeWild = sx >= 2.0;
      const isCave = z.type === "cave" || z.biome === "cave" || z.biome === "mountain";
      const isUnderwater = z.type === "underwater";
      const isSea = z.type === "sea";
      const isForest =
        !isCave &&
        !isUnderwater &&
        !isSea &&
        (z.biome === "forest" ||
          z.id.includes("forest") ||
          z.id.includes("shrine") ||
          z.id.includes("bush") ||
          z.id.includes("safari"));

      // Build branching open-world paths for large wild areas if no explicit custom paths exist
      if (!paths && isLargeWild && !isSea && !isUnderwater) {
        const cx = Math.round(newW / 2);
        const cy = Math.round(newH / 2);
        const mainPaths: Rect[] = [
          // Main north-south spine
          { x: cx - 64, y: 0, w: 128, h: newH },
          // Winding western exploration loop
          { x: Math.round(newW * 0.2), y: Math.round(newH * 0.28), w: Math.round(newW * 0.32), h: 92 },
          { x: Math.round(newW * 0.2), y: Math.round(newH * 0.28), w: 92, h: Math.round(newH * 0.44) },
          { x: Math.round(newW * 0.2), y: Math.round(newH * 0.68), w: Math.round(newW * 0.32), h: 92 },
          // Winding eastern exploration spur
          { x: cx, y: Math.round(newH * 0.46), w: Math.round(newW * 0.32), h: 92 },
          { x: Math.round(newW * 0.78), y: Math.round(newH * 0.22), w: 92, h: Math.round(newH * 0.56) },
        ];
        // Also ensure every exit is connected cleanly to the central hub
        for (const ex of exits) {
          const exCx = Math.round(ex.rect.x + ex.rect.w / 2);
          const exCy = Math.round(ex.rect.y + ex.rect.h / 2);
          if (ex.direction === "west") {
            mainPaths.push({ x: 0, y: exCy - 46, w: cx, h: 92 });
          } else if (ex.direction === "east") {
            mainPaths.push({ x: cx, y: exCy - 46, w: newW - cx, h: 92 });
          } else if (ex.direction === "north" && Math.abs(exCx - cx) > 120) {
            mainPaths.push({ x: exCx - 46, y: 0, w: 92, h: cy });
          } else if (ex.direction === "south" && Math.abs(exCx - cx) > 120) {
            mainPaths.push({ x: exCx - 46, y: cy, w: 92, h: newH - cy });
          }
        }
        paths = mainPaths;
      }

      // Exclusion rectangles so new props/grass never block doors, exits, NPCs, or main trails
      const keepClear: Rect[] = [
        ...exits.map((e) => ({ x: e.rect.x - 40, y: e.rect.y - 40, w: e.rect.w + 80, h: e.rect.h + 80 })),
        ...buildings.map((b) => ({ x: b.x - 36, y: b.y - 36, w: b.w + 72, h: b.h + 90 })),
        ...(paths || []).map((p) => ({ x: p.x - 16, y: p.y - 16, w: p.w + 32, h: p.h + 32 })),
        ...(terrainZones || []).map((tz) => ({ x: tz.x - 18, y: tz.y - 18, w: tz.w + 36, h: tz.h + 36 })),
        ...(landmarks || []).map((lm) => ({ x: lm.x - 48, y: lm.y - 48, w: 96, h: 96 })),
        ...(diveSpots || []).map((d) => ({ x: d.x - 24, y: d.y - 24, w: d.w + 48, h: d.h + 48 })),
        ...npcs.map((n) => ({ x: n.x - 48, y: n.y - 48, w: 96, h: 96 })),
        ...hedges.map((hg) => ({ x: hg.x - 28, y: hg.y - 28, w: hg.w + 56, h: hg.h + 56 })),
        ...(obstacles || []).map((o) => ({ x: o.x - 52, y: o.y - 52, w: 104, h: 104 })),
        ...(staticEncounters || []).map((s) => ({ x: s.x - 64, y: s.y - 64, w: 128, h: 128 })),
        ...(dynamaxDens || []).map((d) => ({ x: d.x - 64, y: d.y - 64, w: 128, h: 128 })),
        { x: Math.round(z.defaultSpawn.x * sx) - 80, y: Math.round(z.defaultSpawn.y * sy) - 80, w: 160, h: 160 },
      ];

      // Add extra wild encounter habitats in large open-world zones
      if (isLargeWild) {
        const extraPatchCount = isForest || isCave ? 6 : 5;
        for (let i = 0; i < extraPatchCount; i++) {
          for (let attempt = 0; attempt < 24; attempt++) {
            const pw = Math.round(240 + rng() * 170);
            const ph = Math.round(160 + rng() * 120);
            const px = Math.round(110 + rng() * Math.max(80, newW - pw - 220));
            const py = Math.round(110 + rng() * Math.max(80, newH - ph - 220));
            const candidate: Rect = { x: px, y: py, w: pw, h: ph };
            const blocked =
              keepClear.some((k) => rectsOverlap(candidate, k, 18)) ||
              tallGrass.some((g) => rectsOverlap(candidate, g, 32)) ||
              (!isSea && !isUnderwater && waterPonds.some((w) => rectsOverlap(candidate, w, 24)));
            if (!blocked) {
              tallGrass.push(candidate);
              break;
            }
          }
        }
      }

      // Add rich biome props (woodland groves, cavern chambers, underwater coral/kelp, wildflowers)
      const grassAvoid = tallGrass;
      const waterAvoid = !isSea && !isUnderwater ? waterPonds : [];

      if (isCave) {
        const targetRocks = 48;
        let added = 0;
        for (let attempt = 0; attempt < 260 && added < targetRocks; attempt++) {
          const rx = Math.round(70 + rng() * (newW - 140));
          const ry = Math.round(70 + rng() * (newH - 140));
          if (pointNearRects(rx, ry, keepClear, 28)) continue;
          if (pointNearRects(rx, ry, grassAvoid, 12)) continue;
          if (rocks.some((r) => Math.hypot(r.x - rx, r.y - ry) < 62)) continue;
          rocks.push({ x: rx, y: ry });
          added++;
        }
      } else if (isUnderwater) {
        const targetProps = 42;
        let added = 0;
        for (let attempt = 0; attempt < 220 && added < targetProps; attempt++) {
          const bx = Math.round(70 + rng() * (newW - 140));
          const by = Math.round(70 + rng() * (newH - 140));
          if (pointNearRects(bx, by, keepClear, 24)) continue;
          if (bushes.some((b) => Math.hypot(b.x - bx, b.y - by) < 58)) continue;
          bushes.push({ x: bx, y: by, kind: rng() < 0.55 ? "coral" : "kelp" });
          added++;
        }
      } else if (isSea) {
        const targetRocks = 26;
        let added = 0;
        for (let attempt = 0; attempt < 180 && added < targetRocks; attempt++) {
          const rx = Math.round(80 + rng() * (newW - 160));
          const ry = Math.round(80 + rng() * (newH - 160));
          if (pointNearRects(rx, ry, keepClear, 32)) continue;
          if (rocks.some((r) => Math.hypot(r.x - rx, r.y - ry) < 90)) continue;
          rocks.push({ x: rx, y: ry });
          added++;
        }
      } else {
        // Forests, Shrines, Routes, Towns
        const targetTrees = isForest ? 58 : isLargeWild ? 38 : 16;
        let addedTrees = 0;
        for (let attempt = 0; attempt < 340 && addedTrees < targetTrees; attempt++) {
          // Cluster trees slightly toward borders & woodland groves for authentic forest feel
          const edgeBias = isForest ? 0.45 : isLargeWild ? 0.5 : 0.78;
          let tx: number;
          let ty: number;
          if (rng() < edgeBias) {
            const side = Math.floor(rng() * 4);
            if (side === 0) {
              tx = 50 + rng() * 240;
              ty = 60 + rng() * (newH - 120);
            } else if (side === 1) {
              tx = newW - 290 + rng() * 240;
              ty = 60 + rng() * (newH - 120);
            } else if (side === 2) {
              tx = 60 + rng() * (newW - 120);
              ty = 55 + rng() * 190;
            } else {
              tx = 60 + rng() * (newW - 120);
              ty = newH - 245 + rng() * 185;
            }
          } else {
            tx = 80 + rng() * (newW - 160);
            ty = 80 + rng() * (newH - 160);
          }
          tx = Math.round(tx);
          ty = Math.round(ty);
          if (pointNearRects(tx, ty, keepClear, 28)) continue;
          if (pointNearRects(tx, ty, grassAvoid, 16)) continue;
          if (pointNearRects(tx, ty, waterAvoid, 28)) continue;
          if (trees.some((t) => Math.hypot(t.x - tx, t.y - ty) < 64)) continue;
          trees.push({ x: tx, y: ty });
          addedTrees++;
        }

        // Lush bushes & berry bushes
        const targetBushes = isForest ? 32 : isLargeWild ? 22 : 10;
        let addedBushes = 0;
        for (let attempt = 0; attempt < 220 && addedBushes < targetBushes; attempt++) {
          const bx = Math.round(70 + rng() * (newW - 140));
          const by = Math.round(70 + rng() * (newH - 140));
          if (pointNearRects(bx, by, keepClear, 20)) continue;
          if (pointNearRects(bx, by, waterAvoid, 20)) continue;
          if (trees.some((t) => Math.hypot(t.x - bx, t.y - by) < 42)) continue;
          if (bushes.some((b) => Math.hypot(b.x - bx, b.y - by) < 52)) continue;
          bushes.push({ x: bx, y: by, kind: rng() < 0.35 ? "berry_bush" : "bush" });
          addedBushes++;
        }

        // Wildflower patches
        const flowerColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0xf472b6, 0xc084fc];
        const targetFlowers = isForest ? 36 : isLargeWild ? 26 : 14;
        for (let i = 0; i < targetFlowers; i++) {
          const fx = Math.round(60 + rng() * (newW - 120));
          const fy = Math.round(60 + rng() * (newH - 120));
          if (pointNearRects(fx, fy, waterAvoid, 18)) continue;
          if (pointNearRects(fx, fy, buildings, 24)) continue;
          flowers.push({
            x: fx,
            y: fy,
            color: flowerColors[Math.floor(rng() * flowerColors.length)],
          });
        }

        // Mossy forest boulders
        if (isForest || isLargeWild) {
          const targetBoulders = isForest ? 12 : 8;
          let addedRocks = 0;
          for (let attempt = 0; attempt < 100 && addedRocks < targetBoulders; attempt++) {
            const rx = Math.round(90 + rng() * (newW - 180));
            const ry = Math.round(90 + rng() * (newH - 180));
            if (pointNearRects(rx, ry, keepClear, 30)) continue;
            if (pointNearRects(rx, ry, waterAvoid, 24)) continue;
            if (trees.some((t) => Math.hypot(t.x - rx, t.y - ry) < 48)) continue;
            rocks.push({ x: rx, y: ry });
            addedRocks++;
          }
        }
      }

      // Add hidden off-trail open-world exploration treasures in large wild/cave/underwater zones
      if (isLargeWild) {
        const biomeTag = isCave ? "cave" : isForest ? "forest" : isSea || isUnderwater ? "water" : "any";
        const lootPool = EXPLORATION_LOOT_POOL.filter(
          (l) => l.biome === "any" || l.biome === biomeTag
        );
        const bonusLootCount = 3;
        let addedLoot = 0;
        for (let attempt = 0; attempt < 120 && addedLoot < bonusLootCount; attempt++) {
          const lx = Math.round(130 + rng() * (newW - 260));
          const ly = Math.round(130 + rng() * (newH - 260));
          if (pointNearRects(lx, ly, keepClear, 40)) continue;
          if (pointNearRects(lx, ly, waterAvoid, 26)) continue;
          if (treasures.some((t) => Math.hypot(t.x - lx, t.y - ly) < 260)) continue;
          const pick = lootPool[Math.floor(rng() * lootPool.length)];
          treasures.push({
            id: `ow_${z.id}_loot_${addedLoot}`,
            x: lx,
            y: ly,
            itemId: pick.itemId,
            label: pick.label,
          });
          addedLoot++;
        }

        // Boost roaming wild Pokémon population so vast open areas feel teeming with life
        roamingCount = Math.max(roamingCount ?? 6, isForest || isCave ? 16 : 13);
      }
    }

    expanded[id] = {
      ...z,
      width: newW,
      height: newH,
      defaultSpawn: {
        x: Math.round(z.defaultSpawn.x * sx),
        y: Math.round(z.defaultSpawn.y * sy),
      },
      paths,
      terrainZones,
      landmarks,
      exits,
      buildings,
      tallGrass,
      waterPonds,
      trees,
      rocks,
      bushes,
      flowers,
      fences,
      hedges: hedges.length > 0 ? hedges : undefined,
      ledges,
      signs,
      windTurbines,
      npcs,
      obstacles,
      staticEncounters,
      dynamaxDens,
      treasures,
      diveSpots,
      roamingCount,
    };
  }

  return expanded;
}
