"use client";

import React, { useEffect, useRef } from "react";
import { HMType, KantoStoryFlag, PokemonInstance, RegionInfo, TrainerCustomization } from "@/types/pokemon";
import { getPokemonSpriteUrl, getShinyOdds, getSpeciesTemplate } from "@/data/pokemonCatalog";
import {
  checkBuildingAccess,
  DiveSpot,
  DynamaxDen,
  rollWildEncounter,
  StaticEncounter,
  WorldBuilding,
  WorldNpc,
  WorldObstacle,
  WorldTreasure,
  WorldZone,
} from "@/data/worldMaps";
import {
  getPixelSprite,
  SpriteDirection,
  TraversalMode,
} from "@/assets/pixelSpriteAtlas";

export interface OnlinePlayer {
  id: string;
  name: string;
  region: string;
  zoneId?: string;
  x: number;
  y: number;
  outfit: string;
  hat: string;
}

export interface PhaserOverworldProps {
  region: RegionInfo;
  zone: WorldZone;
  spawnPos: { x: number; y: number };
  trainer: TrainerCustomization;
  isChampion: boolean;
  leadPokemon?: PokemonInstance | null;
  followingEnabled?: boolean;
  paused?: boolean;
  badgesCount?: number;
  shinyCharm?: boolean;
  defeatedTrainers?: string[];
  collectedTreasures?: string[];
  unlockedHms?: HMType[];
  storyFlags?: KantoStoryFlag[];
  ownedItemIds?: string[];
  defeatedStatics?: string[];
  clearedObstacles?: string[];
  isFlying?: boolean;
  flyMountDexId?: number | null;
  surfMountDexId?: number | null;
  flyTransition?: { targetName: string; mountDexId: number } | null;
  onlinePlayers: OnlinePlayer[];
  onMove: (x: number, y: number) => void;
  onWildEncounter: () => void;
  onRoamingEncounter?: (dexId: number, level: number, shiny: boolean) => void;
  onDynamaxDenInteract?: (den: DynamaxDen) => void;
  onDiveSpotInteract?: (spot: DiveSpot) => void;
  onTreasureCollect?: (treasure: WorldTreasure) => void;
  onObstacleInteract?: (obstacle: WorldObstacle) => void;
  onStaticEncounter?: (enc: StaticEncounter) => void;
  onToggleFly?: () => void;
  onFish?: () => void;
  onZoneTransition: (targetZoneId: string, targetX: number, targetY: number) => void;
  onBlockedExit?: (reason: string) => void;
  onEnterBuilding: (building: WorldBuilding) => void;
  onNpcInteract: (npc: WorldNpc) => void;
  onFollowerTalk: (message: string) => void;
  onOnlinePlayerClick?: (player: OnlinePlayer) => void;
}

const GIANT_SPECIES = new Set([
  "Onix",
  "Steelix",
  "Gyarados",
  "Snorlax",
  "Wailord",
  "Dragonite",
  "Garchomp",
  "Metagross",
  "Charizard",
  "Dondozo",
  "Baxcalibur",
]);

const TINY_SPECIES = new Set([
  "Pichu",
  "Joltik",
  "Togepi",
  "Rowlet",
  "Sobble",
  "Mudkip",
  "Squirtle",
  "Charmander",
  "Bulbasaur",
  "Piplup",
  "Turtwig",
  "Chimchar",
  "Cyndaquil",
  "Totodile",
  "Chikorita",
  "Treecko",
  "Torchic",
  "Snivy",
  "Tepig",
  "Oshawott",
  "Chespin",
  "Fennekin",
  "Froakie",
  "Litten",
  "Popplio",
  "Grookey",
  "Scorbunny",
  "Sprigatito",
  "Fuecoco",
  "Quaxly",
]);

function getFollowerScale(mon: PokemonInstance): number {
  if (GIANT_SPECIES.has(mon.speciesName)) return 1.45;
  if (TINY_SPECIES.has(mon.speciesName)) return 0.88;
  return 1.1;
}

function getFollowerReaction(mon: PokemonInstance, zone: WorldZone, x: number, y: number): string {
  const nearWater = zone.waterPonds.some(
    (w) => x >= w.x - 40 && x <= w.x + w.w + 40 && y >= w.y - 40 && y <= w.y + w.h + 40
  );
  const inGrass = zone.tallGrass.some(
    (g) => x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h
  );

  if (zone.type === "underwater") {
    return `${mon.nickname} glides gracefully beside you through the glowing coral reef!`;
  }
  if (nearWater && mon.types.includes("Water")) {
    return `${mon.nickname} splashes joyfully near the shimmering water!`;
  }
  if (zone.type === "cave") {
    return `${mon.nickname} listens to the echoes of ${zone.name} with curiosity!`;
  }
  if (zone.type === "interior") {
    return `${mon.nickname} explores ${zone.name} calmly by your side.`;
  }
  if (mon.types.includes("Flying") || mon.ability === "Levitate") {
    return `${mon.nickname} hovers gracefully on the gentle breeze!`;
  }
  if (inGrass) {
    return `${mon.nickname} spots wild Pokémon rustling in the bushes!`;
  }
  if (GIANT_SPECIES.has(mon.speciesName)) {
    return `${mon.nickname} towers beside you, watching over the path!`;
  }
  return `${mon.nickname} beams at you happily! (Friendship: ${mon.friendship})`;
}

function hexStr(n: number, alpha = 1): string {
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

interface RoamingMon {
  uid: string;
  dexId: number;
  name: string;
  level: number;
  shiny: boolean;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  waitTimer: number;
  facingLeft: boolean;
  hopPhase: number;
  cooldown: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life?: number;
}

interface ClickTarget {
  x: number;
  y: number;
  w: number;
  h: number;
  onClick: () => void;
}

interface RenderBillboard {
  sortY: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

const pokeSpriteCache = new Map<string, HTMLImageElement | "loading" | "error">();

function getPokeApiImage(dexId: number, shiny: boolean): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  const key = `${dexId}_${shiny ? "s" : "n"}`;
  const existing = pokeSpriteCache.get(key);
  if (existing && typeof existing !== "string") {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  if (existing === "loading" || existing === "error") return null;

  pokeSpriteCache.set(key, "loading");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    pokeSpriteCache.set(key, img);
  };
  img.onerror = () => {
    pokeSpriteCache.set(key, "error");
  };
  img.src = getPokemonSpriteUrl(dexId, shiny);
  return null;
}

export default function PhaserOverworld({
  region,
  zone,
  spawnPos,
  trainer,
  isChampion,
  leadPokemon = null,
  followingEnabled = true,
  paused = false,
  badgesCount = 0,
  shinyCharm = false,
  defeatedTrainers = [],
  collectedTreasures = [],
  unlockedHms = [],
  storyFlags = [],
  ownedItemIds = [],
  defeatedStatics = [],
  clearedObstacles = [],
  isFlying = false,
  flyMountDexId = null,
  surfMountDexId = null,
  flyTransition = null,
  onlinePlayers,
  onMove,
  onWildEncounter,
  onRoamingEncounter,
  onDynamaxDenInteract,
  onDiveSpotInteract,
  onTreasureCollect,
  onObstacleInteract,
  onStaticEncounter,
  onToggleFly,
  onFish,
  onZoneTransition,
  onBlockedExit,
  onEnterBuilding,
  onNpcInteract,
  onFollowerTalk,
  onOnlinePlayerClick,
}: PhaserOverworldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    region,
    zone,
    spawnPos,
    trainer,
    isChampion,
    leadPokemon,
    followingEnabled,
    paused,
    badgesCount,
    shinyCharm,
    defeatedTrainers,
    collectedTreasures,
    unlockedHms,
    storyFlags,
    ownedItemIds,
    defeatedStatics,
    clearedObstacles,
    isFlying,
    flyMountDexId,
    surfMountDexId,
    flyTransition,
    onlinePlayers,
  });
  stateRef.current = {
    region,
    zone,
    spawnPos,
    trainer,
    isChampion,
    leadPokemon,
    followingEnabled,
    paused,
    badgesCount,
    shinyCharm,
    defeatedTrainers,
    collectedTreasures,
    unlockedHms,
    storyFlags,
    ownedItemIds,
    defeatedStatics,
    clearedObstacles,
    isFlying,
    flyMountDexId,
    surfMountDexId,
    flyTransition,
    onlinePlayers,
  };

  const callbacksRef = useRef({
    onMove,
    onWildEncounter,
    onRoamingEncounter,
    onDynamaxDenInteract,
    onDiveSpotInteract,
    onTreasureCollect,
    onObstacleInteract,
    onStaticEncounter,
    onToggleFly,
    onFish,
    onZoneTransition,
    onBlockedExit,
    onEnterBuilding,
    onNpcInteract,
    onFollowerTalk,
    onOnlinePlayerClick,
  });
  callbacksRef.current = {
    onMove,
    onWildEncounter,
    onRoamingEncounter,
    onDynamaxDenInteract,
    onDiveSpotInteract,
    onTreasureCollect,
    onObstacleInteract,
    onStaticEncounter,
    onToggleFly,
    onFish,
    onZoneTransition,
    onBlockedExit,
    onEnterBuilding,
    onNpcInteract,
    onFollowerTalk,
    onOnlinePlayerClick,
  };

  // Mutable live simulation state
  const simRef = useRef({
    zoneKey: "",
    playerX: spawnPos.x,
    playerY: spawnPos.y,
    playerDir: "down" as SpriteDirection,
    walkTimer: 0,
    walkFrame: 0,
    camX: spawnPos.x,
    camY: spawnPos.y,
    followerX: spawnPos.x - 36,
    followerY: spawnPos.y + 8,
    trail: [] as { x: number; y: number }[],
    portalCooldown: 0,
    lastEmit: 0,
    popSprings: new Map<string, { val: number; vel: number }>(),
    bushRustles: new Map<string, number>(),
    roamingMons: [] as RoamingMon[],
    particles: [] as AmbientParticle[],
    burstParticles: [] as AmbientParticle[],
    exclamation: null as { x: number; y: number; until: number } | null,
    followerEmoteUntil: 0,
    clickTargets: [] as ClickTarget[],
    ledgeJump: null as {
      startX: number;
      startY: number;
      targetX: number;
      targetY: number;
      progress: number;
      duration: number;
    } | null,
    jumpZ: 0,
  });

  // Reset simulation when zone or region or spawn changes
  useEffect(() => {
    const sim = simRef.current;
    const key = `${region.id}:${zone.id}:${spawnPos.x}:${spawnPos.y}`;
    if (sim.zoneKey === key) return;
    sim.zoneKey = key;
    sim.playerX = spawnPos.x;
    sim.playerY = spawnPos.y;
    sim.camX = spawnPos.x;
    sim.camY = spawnPos.y;
    sim.followerX = spawnPos.x - 38;
    sim.followerY = spawnPos.y + 6;
    sim.trail = [];
    sim.portalCooldown = performance.now() + 500;
    sim.popSprings.clear();
    sim.bushRustles.clear();
    sim.burstParticles = [];
    sim.exclamation = null;
    sim.ledgeJump = null;
    sim.jumpZ = 0;

    // Seed ambient particles
    const particleColor =
      zone.type === "underwater"
        ? "#bae6fd"
        : zone.type === "cave"
        ? "#a5b4fc"
        : region.theme.ambientParticle === "sakura"
        ? "#f9a8d4"
        : region.theme.ambientParticle === "snow"
        ? "#e0f2fe"
        : "#fef08a";
    const count = zone.type === "interior" ? 8 : 30;
    sim.particles = Array.from({ length: count }, () => ({
      x: Math.random() * zone.width,
      y: Math.random() * zone.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: zone.type === "underwater" ? -0.4 - Math.random() * 0.5 : -0.2 - Math.random() * 0.35,
      size: 2 + Math.floor(Math.random() * 3),
      color: particleColor,
    }));

    // Seed visible roaming wild Pokémon anchored around bushes/tallGrass/water
    const roamingCount = zone.roamingCount ?? 0;
    const anchors: { x: number; y: number }[] = [
      ...zone.tallGrass.map((g) => ({ x: g.x + g.w / 2, y: g.y + g.h / 2 })),
      ...(zone.bushes || []).map((b) => ({ x: b.x, y: b.y })),
    ];
    if (anchors.length === 0) {
      anchors.push({ x: zone.width * 0.3, y: zone.height * 0.4 }, { x: zone.width * 0.7, y: zone.height * 0.5 });
    }

    const spawned: RoamingMon[] = [];
    for (let i = 0; i < roamingCount; i++) {
      const anchor = anchors[i % anchors.length];
      const rolled = rollWildEncounter(zone, region, zone.type === "sea");
      const species = getSpeciesTemplate(rolled.dexId);
      const shiny = Math.random() < getShinyOdds(rolled.dexId, stateRef.current.shinyCharm);
      const hx = Math.max(70, Math.min(zone.width - 70, anchor.x + (Math.random() - 0.5) * 90));
      const hy = Math.max(70, Math.min(zone.height - 70, anchor.y + (Math.random() - 0.5) * 70));
      spawned.push({
        uid: `roam_${zone.id}_${i}_${Date.now()}`,
        dexId: rolled.dexId,
        name: species.name,
        level: rolled.level,
        shiny,
        x: hx,
        y: hy,
        homeX: hx,
        homeY: hy,
        vx: 0,
        vy: 0,
        waitTimer: 20 + Math.random() * 80,
        facingLeft: Math.random() < 0.5,
        hopPhase: Math.random() * Math.PI * 2,
        cooldown: 0,
      });
      // Pre-warm PokeAPI image
      getPokeApiImage(rolled.dexId, shiny);
    }
    sim.roamingMons = spawned;
  }, [region, zone, spawnPos.x, spawnPos.y]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const keys = new Set<string>();
    const justPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.paused) {
        justPressed.clear();
        return;
      }
      const activeTag = document.activeElement?.tagName;
      if (activeTag && ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag)) return;
      const lower = e.key.toLowerCase();
      if (!e.repeat && !keys.has(lower)) justPressed.add(lower);
      keys.add(lower);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    const onPointerDown = (e: MouseEvent) => {
      if (stateRef.current.paused) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const targets = simRef.current.clickTargets;
      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        if (px >= t.x && px <= t.x + t.w && py >= t.y && py <= t.y + t.h) {
          t.onClick();
          break;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousedown", onPointerDown);

    let rafId = 0;
    let lastTime = performance.now();

    function stepSpring(id: string, target: number, dt: number): number {
      const springs = simRef.current.popSprings;
      let s = springs.get(id);
      if (!s) {
        s = { val: 0.04, vel: 0 };
        springs.set(id, s);
      }
      const stiffness = 155;
      const damping = 13.5;
      const force = (target - s.val) * stiffness - s.vel * damping;
      s.vel += force * dt;
      s.val = Math.max(0.04, Math.min(1.22, s.val + s.vel * dt));
      return s.val;
    }

    function triggerRoamingBattle(mon: RoamingMon) {
      const now = performance.now();
      if (now < simRef.current.portalCooldown || mon.cooldown > now) return;
      simRef.current.portalCooldown = now + 900;
      mon.cooldown = now + 10000;
      if (callbacksRef.current.onRoamingEncounter) {
        callbacksRef.current.onRoamingEncounter(mon.dexId, mon.level, mon.shiny);
      } else {
        callbacksRef.current.onWildEncounter();
      }
      // Respawn a fresh wild Pokémon at its home patch shortly after
      const currZone = stateRef.current.zone;
      const currRegion = stateRef.current.region;
      const rolled = rollWildEncounter(currZone, currRegion, currZone.type === "sea");
      const sp = getSpeciesTemplate(rolled.dexId);
      mon.dexId = rolled.dexId;
      mon.name = sp.name;
      mon.level = rolled.level;
      mon.shiny = Math.random() < getShinyOdds(rolled.dexId, stateRef.current.shinyCharm);
      mon.x = mon.homeX;
      mon.y = mon.homeY;
      getPokeApiImage(mon.dexId, mon.shiny);
    }

    function loop(now: number) {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      const parent = canvas!.parentElement;
      if (parent) {
        const w = Math.max(320, parent.clientWidth);
        const h = Math.max(240, parent.clientHeight);
        if (canvas!.width !== w || canvas!.height !== h) {
          canvas!.width = w;
          canvas!.height = h;
        }
      }

      const viewW = canvas!.width;
      const viewH = canvas!.height;
      const z = stateRef.current.zone;
      const reg = stateRef.current.region;
      const tr = stateRef.current.trainer;
      const sim = simRef.current;
      const isPaused = stateRef.current.paused;

      // Movement & Interactions
      let moved = false;
      if (isPaused) {
        keys.clear();
        justPressed.clear();
      } else {
        const sprint = keys.has("shift") ? 1.48 : 1.0;
        const canSoarOutdoors =
          stateRef.current.isFlying &&
          z.type !== "interior" &&
          z.type !== "cave" &&
          z.type !== "underwater";
        const flyBoost = canSoarOutdoors ? 1.55 : 1.0;
        const speed = 195 * sprint * flyBoost * dt;
        let dx = 0;
        let dy = 0;
        if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
        if (keys.has("arrowright") || keys.has("d")) {
          dx += 1;
        }
        if (keys.has("arrowup") || keys.has("w")) dy -= 1;
        if (keys.has("arrowdown") || keys.has("s")) dy += 1;

        // Active one-way ledge jump arc (smoothly carries player over the cliff ridge)
        if (sim.ledgeJump) {
          const lj = sim.ledgeJump;
          lj.progress = Math.min(1, lj.progress + dt / lj.duration);
          const t = lj.progress;
          sim.playerX = lj.startX + (lj.targetX - lj.startX) * t;
          sim.playerY = lj.startY + (lj.targetY - lj.startY) * t;
          sim.jumpZ = Math.sin(t * Math.PI) * 34;
          sim.playerDir = "down";
          sim.walkTimer += dt * 10;
          sim.walkFrame = Math.floor(sim.walkTimer) % 3;
          moved = true;

          // Keep following partner hopping smoothly behind
          sim.trail.push({ x: sim.playerX, y: sim.playerY });
          if (sim.trail.length > 10) {
            const target = sim.trail.shift()!;
            sim.followerX += (target.x - sim.followerX) * 0.45;
            sim.followerY += (target.y - sim.followerY) * 0.45;
          }

          if (t >= 1) {
            sim.playerX = lj.targetX;
            sim.playerY = lj.targetY;
            sim.ledgeJump = null;
            sim.jumpZ = 0;
            // Landing dust burst
            for (let k = 0; k < 6; k++) {
              sim.burstParticles.push({
                x: sim.playerX + (Math.random() - 0.5) * 20,
                y: sim.playerY + 4,
                vx: (Math.random() - 0.5) * 2.2,
                vy: -0.7 - Math.random() * 1.1,
                size: 4,
                color: k % 2 === 0 ? "#e7d8b1" : "#b45309",
                life: 16,
              });
            }
            callbacksRef.current.onMove(Math.round(sim.playerX), Math.round(sim.playerY));
          }
        } else if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy) || 1;
          let nextX = Math.max(24, Math.min(z.width - 24, sim.playerX + (dx / len) * speed));
          let nextY = Math.max(24, Math.min(z.height - 24, sim.playerY + (dy / len) * speed));

          // Smooth axis-sliding solid collision for hedges, fences, uncleared HM obstacles, and bushes
          const isBlockedPoint = (px: number, py: number, fromX: number, fromY: number): boolean => {
            for (const hg of z.hedges || []) {
              const pad = 14;
              if (
                px >= hg.x - pad &&
                px <= hg.x + hg.w + pad &&
                py >= hg.y - pad &&
                py <= hg.y + hg.h + pad
              ) {
                return true;
              }
            }
            for (const f of z.fences || []) {
              const pad = 10;
              const fh = f.h || 10;
              if (
                px >= f.x - pad &&
                px <= f.x + f.w + pad &&
                py >= f.y - pad &&
                py <= f.y + fh + pad
              ) {
                return true;
              }
            }
            for (const obs of z.obstacles || []) {
              if (stateRef.current.clearedObstacles.includes(obs.id)) continue;
              const rad = 30;
              const nextDist = Math.hypot(px - obs.x, py - obs.y);
              if (nextDist < rad) {
                const curDist = Math.hypot(fromX - obs.x, fromY - obs.y);
                if (curDist >= rad - 1 || nextDist < curDist) return true;
              }
            }
            for (const b of z.bushes || []) {
              if (b.kind !== "bush" && b.kind !== "berry_bush") continue;
              const rad = 16;
              const nextDist = Math.hypot(px - b.x, py - b.y);
              if (nextDist < rad) {
                const curDist = Math.hypot(fromX - b.x, fromY - b.y);
                if (curDist >= rad - 1 || nextDist < curDist) return true;
              }
            }
            return false;
          };

          if (!canSoarOutdoors) {
            if (isBlockedPoint(nextX, sim.playerY, sim.playerX, sim.playerY)) {
              nextX = sim.playerX;
            }
            if (isBlockedPoint(nextX, nextY, nextX, sim.playerY)) {
              nextY = sim.playerY;
            }
          }

          // Check classic Pokémon one-way ledges: solid from south/sides, jumpable southward from north!
          let startedLedgeJump = false;
          if (!canSoarOutdoors && (z.ledges || []).length > 0) {
            const padX = 10;
            const padTop = 8;
            const padBot = 14;
            for (const lg of z.ledges!) {
              const withinX = nextX >= lg.x - padX && nextX <= lg.x + lg.w + padX;
              const withinY = nextY >= lg.y - padTop && nextY <= lg.y + lg.h + padBot;
              if (!withinX || !withinY) continue;

              const wasNorth = sim.playerY <= lg.y + 2;
              const wasSouth = sim.playerY >= lg.y + lg.h + 4;
              const wasOverX =
                sim.playerX >= lg.x - padX + 2 && sim.playerX <= lg.x + lg.w + padX - 2;

              if (wasNorth && wasOverX && dy > 0) {
                // Jump off the ledge southward!
                const landX = Math.max(28, Math.min(z.width - 28, nextX));
                const landY = Math.min(z.height - 28, lg.y + lg.h + 28);
                sim.ledgeJump = {
                  startX: sim.playerX,
                  startY: sim.playerY,
                  targetX: landX,
                  targetY: landY,
                  progress: 0,
                  duration: 0.34,
                };
                sim.playerDir = "down";
                startedLedgeJump = true;
                for (let k = 0; k < 3; k++) {
                  sim.burstParticles.push({
                    x: sim.playerX + (Math.random() - 0.5) * 14,
                    y: sim.playerY,
                    vx: (Math.random() - 0.5) * 1.4,
                    vy: -0.8 - Math.random() * 0.8,
                    size: 3,
                    color: "#e7d8b1",
                    life: 12,
                  });
                }
                break;
              } else if (wasSouth && wasOverX) {
                // Solidly block walking up/north through the ledge (allow sliding east/west)
                nextY = Math.max(sim.playerY, lg.y + lg.h + padBot);
              } else if (wasNorth && wasOverX) {
                // Moving sideways along the top lip without pressing down
                nextY = Math.min(sim.playerY, lg.y - padTop);
              } else {
                // Approaching from the left or right side of the ledge wall
                nextX = sim.playerX;
              }
            }
          }

          if (!startedLedgeJump) {
            sim.playerX = nextX;
            sim.playerY = nextY;
          }
          moved = true;

          if (!startedLedgeJump) {
            if (Math.abs(dx) > Math.abs(dy)) {
              sim.playerDir = dx < 0 ? "left" : "right";
            } else {
              sim.playerDir = dy < 0 ? "up" : "down";
            }
          }
          sim.walkTimer += dt * (keys.has("shift") ? 11 : 7.5);
          sim.walkFrame = Math.floor(sim.walkTimer) % 3;

          // Trail for Following Pokémon
          sim.trail.push({ x: sim.playerX, y: sim.playerY });
          if (sim.trail.length > 14) {
            const target = sim.trail.shift()!;
            sim.followerX += (target.x - sim.followerX) * 0.35;
            sim.followerY += (target.y - sim.followerY) * 0.35;
          }

          if (now - sim.lastEmit > 120) {
            sim.lastEmit = now;
            callbacksRef.current.onMove(Math.round(sim.playerX), Math.round(sim.playerY));
          }

          // Rustle nearby bushes & spawn leaf bursts!
          if (!canSoarOutdoors) {
            for (let bi = 0; bi < (z.bushes || []).length; bi++) {
              const b = z.bushes![bi];
              const dist = Math.hypot(sim.playerX - b.x, sim.playerY - b.y);
              if (dist < 32) {
                const bKey = `bush_${bi}`;
                if ((sim.bushRustles.get(bKey) ?? 0) < now - 450) {
                  sim.bushRustles.set(bKey, now);
                  for (let p = 0; p < 4; p++) {
                    sim.burstParticles.push({
                      x: b.x + (Math.random() - 0.5) * 14,
                      y: b.y - 8,
                      vx: (Math.random() - 0.5) * 1.4,
                      vy: -1.1 - Math.random() * 0.9,
                      size: 3,
                      color: b.kind === "coral" ? "#f472b6" : b.kind === "kelp" ? "#34d399" : "#4ade80",
                      life: 28,
                    });
                  }
                }
              }
            }
          }

          // Building Door Checks
          if (now > sim.portalCooldown) {
            for (const b of z.buildings) {
              const d = b.doorRect;
              if (
                sim.playerX >= d.x &&
                sim.playerX <= d.x + d.w &&
                sim.playerY >= d.y &&
                sim.playerY <= d.y + d.h
              ) {
                const access = checkBuildingAccess(
                  b,
                  stateRef.current.badgesCount,
                  stateRef.current.storyFlags
                );
                if (!access.allowed) {
                  sim.playerY = Math.max(sim.playerY, d.y + d.h + 10);
                  sim.portalCooldown = now + 1100;
                  callbacksRef.current.onEnterBuilding(b);
                  justPressed.clear();
                  return;
                }
                sim.portalCooldown = now + 800;
                callbacksRef.current.onEnterBuilding(b);
                justPressed.clear();
                return;
              }
            }

            // Zone Exit Checks (Badges, HM, Story Flag, Key Item)
            for (const ex of z.exits) {
              const r = ex.rect;
              if (
                sim.playerX >= r.x &&
                sim.playerX <= r.x + r.w &&
                sim.playerY >= r.y &&
                sim.playerY <= r.y + r.h
              ) {
                if (ex.requiredBadges && stateRef.current.badgesCount < ex.requiredBadges) {
                  sim.portalCooldown = now + 1200;
                  callbacksRef.current.onBlockedExit?.(
                    ex.blockedMessage ||
                      `Requires ${ex.requiredBadges} Badges${ex.requiredHm ? ` & HM ${ex.requiredHm}` : ""} to enter!`
                  );
                  break;
                }
                if (
                  ex.requiredHm &&
                  !stateRef.current.unlockedHms.includes(ex.requiredHm)
                ) {
                  sim.portalCooldown = now + 1200;
                  callbacksRef.current.onBlockedExit?.(
                    ex.blockedMessage || `Requires HM ${ex.requiredHm} to proceed!`
                  );
                  break;
                }
                if (
                  ex.requiredStoryFlag &&
                  !stateRef.current.storyFlags.includes(ex.requiredStoryFlag)
                ) {
                  sim.portalCooldown = now + 1200;
                  callbacksRef.current.onBlockedExit?.(
                    ex.blockedMessage || `A story event blocks the way forward.`
                  );
                  break;
                }
                if (
                  ex.requiredItem &&
                  !stateRef.current.ownedItemIds.includes(ex.requiredItem)
                ) {
                  sim.portalCooldown = now + 1200;
                  callbacksRef.current.onBlockedExit?.(
                    ex.blockedMessage || `Requires a special Key Item to pass.`
                  );
                  break;
                }
                sim.portalCooldown = now + 800;
                callbacksRef.current.onZoneTransition(ex.targetZoneId, ex.targetX, ex.targetY);
                justPressed.clear();
                return;
              }
            }
          }
        } else {
          sim.walkFrame = 0;
        }

        // Trainer Line-of-Sight (!)
        if (now > sim.portalCooldown) {
          for (const npc of z.npcs) {
            if (npc.action.type !== "trainer") continue;
            if (stateRef.current.defeatedTrainers.includes(npc.id)) continue;
            const range = npc.action.sightRange ?? 120;
            const facing = npc.action.facing ?? "down";
            const tdx = sim.playerX - npc.x;
            const tdy = sim.playerY - npc.y;
            const inSight =
              (facing === "left" && tdx < 0 && tdx > -range && Math.abs(tdy) < 30) ||
              (facing === "right" && tdx > 0 && tdx < range && Math.abs(tdy) < 30) ||
              (facing === "up" && tdy < 0 && tdy > -range && Math.abs(tdx) < 30) ||
              (facing === "down" && tdy > 0 && tdy < range && Math.abs(tdx) < 30);
            if (inSight) {
              sim.portalCooldown = now + 1800;
              sim.exclamation = { x: npc.x, y: npc.y, until: now + 360 };
              setTimeout(() => {
                callbacksRef.current.onNpcInteract(npc);
              }, 320);
              break;
            }
          }
        }

        // Roaming wild Pokémon AI & direct encounter proximity
        for (const mon of sim.roamingMons) {
          mon.hopPhase += dt * 4.5;
          if (mon.cooldown > now) continue;
          if (mon.waitTimer > 0) {
            mon.waitTimer -= dt * 30;
            mon.x += mon.vx * dt * 24;
            mon.y += mon.vy * dt * 24;
            mon.x = Math.max(40, Math.min(z.width - 40, mon.x));
            mon.y = Math.max(40, Math.min(z.height - 40, mon.y));
          } else {
            const angle = Math.atan2(mon.homeY - mon.y, mon.homeX - mon.x) + (Math.random() - 0.5) * 1.9;
            const spd = 0.7 + Math.random() * 0.7;
            mon.vx = Math.cos(angle) * spd;
            mon.vy = Math.sin(angle) * spd;
            mon.facingLeft = mon.vx < 0;
            mon.waitTimer = 30 + Math.random() * 65;
          }

          const distToPlayer = Math.hypot(sim.playerX - mon.x, sim.playerY - mon.y);
          if (distToPlayer < 30 && now > sim.portalCooldown && !canSoarOutdoors) {
            triggerRoamingBattle(mon);
            break;
          }
        }

        // Toggle Let's Go Aerial Flying (G)
        if (justPressed.has("g")) {
          callbacksRef.current.onToggleFly?.();
        }

        // Cast Fishing Rod near water or in sea (R)
        if (justPressed.has("r")) {
          const nearWater =
            z.type === "sea" ||
            z.waterPonds.some(
              (w) =>
                sim.playerX >= w.x - 65 &&
                sim.playerX <= w.x + w.w + 65 &&
                sim.playerY >= w.y - 65 &&
                sim.playerY <= w.y + w.h + 65
            );
          if (nearWater) {
            callbacksRef.current.onFish?.();
          } else {
            callbacksRef.current.onBlockedExit?.("Stand near water or a sea route to cast your Fishing Rod!");
          }
        }

        // Handle Interact keys (Space / Enter / E) & Dive shortcut (V) & Follower talk (F)
        const interactPressed = justPressed.has(" ") || justPressed.has("enter") || justPressed.has("e");
        const diveKeyPressed = justPressed.has("v") || interactPressed;

        if (diveKeyPressed && now > sim.portalCooldown) {
          const spot = (z.diveSpots || []).find(
            (s) =>
              sim.playerX >= s.x - 16 &&
              sim.playerX <= s.x + s.w + 16 &&
              sim.playerY >= s.y - 16 &&
              sim.playerY <= s.y + s.h + 16
          );
          if (spot && (justPressed.has("v") || interactPressed)) {
            sim.portalCooldown = now + 800;
            callbacksRef.current.onDiveSpotInteract?.(spot);
            justPressed.clear();
            return;
          }
        }

        if (interactPressed) {
          // 0a. Nearby Static Encounter (Legendaries, Snorlax, Ghost Marowak, etc.)
          const nearStatic = (z.staticEncounters || []).find(
            (s) =>
              !stateRef.current.defeatedStatics.includes(s.id) &&
              Math.hypot(sim.playerX - s.x, sim.playerY - s.y) < 74
          );
          if (nearStatic) {
            callbacksRef.current.onStaticEncounter?.(nearStatic);
            justPressed.clear();
            return;
          }

          // 0b. Nearby HM Obstacle (Cut Tree / Strength Boulder / Rock Smash)
          const nearObstacle = (z.obstacles || []).find(
            (o) =>
              !stateRef.current.clearedObstacles.includes(o.id) &&
              Math.hypot(sim.playerX - o.x, sim.playerY - o.y) < 62
          );
          if (nearObstacle) {
            callbacksRef.current.onObstacleInteract?.(nearObstacle);
            justPressed.clear();
            return;
          }

          // 1. Nearby Treasure Chest
          const nearTreasure = (z.treasures || []).find(
            (t) =>
              !stateRef.current.collectedTreasures.includes(t.id) &&
              Math.hypot(sim.playerX - t.x, sim.playerY - t.y) < 58
          );
          if (nearTreasure) {
            callbacksRef.current.onTreasureCollect?.(nearTreasure);
            justPressed.clear();
            return;
          }

          // 2. Nearby Dynamax Den
          const nearDen = (z.dynamaxDens || []).find(
            (d) => Math.hypot(sim.playerX - d.x, sim.playerY - d.y) < 68
          );
          if (nearDen) {
            callbacksRef.current.onDynamaxDenInteract?.(nearDen);
            justPressed.clear();
            return;
          }

          // 3. Nearby NPC or Sign/Mailbox
          const interactables: WorldNpc[] = [
            ...z.npcs,
            ...(z.signs || []).map((s) => ({
              id: s.id,
              name: s.kind === "mailbox" ? "Mailbox" : "Signpost",
              role: "Town Landmark",
              x: s.x,
              y: s.y,
              shirtColor: 0,
              hairColor: 0,
              action: { type: "dialogue", text: s.text } as const,
            })),
          ];
          let nearestNpc: WorldNpc | null = null;
          let nearestDist = 68;
          for (const item of interactables) {
            const d = Math.hypot(sim.playerX - item.x, sim.playerY - item.y);
            if (d < nearestDist) {
              nearestDist = d;
              nearestNpc = item;
            }
          }
          if (nearestNpc) {
            callbacksRef.current.onNpcInteract(nearestNpc);
          } else {
            // 4. Nearby Roaming Pokémon
            const nearMon = sim.roamingMons.find(
              (m) => Math.hypot(sim.playerX - m.x, sim.playerY - m.y) < 66
            );
            if (nearMon) triggerRoamingBattle(nearMon);
          }
        }

        if (
          justPressed.has("f") &&
          stateRef.current.leadPokemon &&
          stateRef.current.followingEnabled !== false
        ) {
          sim.followerEmoteUntil = now + 1800;
          callbacksRef.current.onFollowerTalk(
            getFollowerReaction(stateRef.current.leadPokemon, z, sim.followerX, sim.followerY)
          );
        }
      }
      justPressed.clear();

      // Smooth Camera Follow
      sim.camX += (sim.playerX - sim.camX) * 0.14;
      sim.camY += (sim.playerY - sim.camY) * 0.14;

      // 2.5D Hybrid Perspective Projection Helper
      const zoom = 1.08;
      const tiltY = 0.78;
      const centerX = viewW * 0.5;
      const centerY = viewH * 0.54;

      function project(wx: number, wy: number, wz = 0) {
        const dx = wx - sim.camX;
        const dy = wy - sim.camY;
        const denom = Math.max(0.42, 1 - dy * 0.00105);
        const scale = (1 / denom) * zoom;
        return {
          sx: centerX + dx * scale,
          sy: centerY + dy * tiltY * scale - wz * scale,
          scale,
          dy,
        };
      }

      // Draw Sky / Underwater Backdrop
      ctx!.imageSmoothingEnabled = false;
      const skyGrad = ctx!.createLinearGradient(0, 0, 0, viewH);
      if (z.type === "underwater") {
        skyGrad.addColorStop(0, "#083344");
        skyGrad.addColorStop(0.45, "#0e7490");
        skyGrad.addColorStop(1, "#042f4b");
      } else {
        skyGrad.addColorStop(0, hexStr(z.skyColor));
        skyGrad.addColorStop(0.55, hexStr(z.groundColor, 0.35));
        skyGrad.addColorStop(1, "#020617");
      }
      ctx!.fillStyle = skyGrad;
      ctx!.fillRect(0, 0, viewW, viewH);

      // Parallax Mountains or Underwater Sunbeams
      if (z.type === "underwater") {
        ctx!.save();
        for (let i = 0; i < 6; i++) {
          const rx = ((i * 220 - sim.camX * 0.2) % (viewW + 240)) - 60;
          const beamGrad = ctx!.createLinearGradient(rx, 0, rx + 70, viewH * 0.75);
          beamGrad.addColorStop(0, "rgba(125, 211, 252, 0.18)");
          beamGrad.addColorStop(1, "rgba(125, 211, 252, 0)");
          ctx!.fillStyle = beamGrad;
          ctx!.beginPath();
          ctx!.moveTo(rx, 0);
          ctx!.lineTo(rx + 60, 0);
          ctx!.lineTo(rx + 140, viewH * 0.75);
          ctx!.lineTo(rx + 40, viewH * 0.75);
          ctx!.closePath();
          ctx!.fill();
        }
        ctx!.restore();
      } else if (z.type !== "interior") {
        const mColor = z.biome === "sea" ? "rgba(3,105,161,0.42)" : z.biome === "cave" ? "rgba(30,41,59,0.65)" : "rgba(30,58,47,0.52)";
        ctx!.fillStyle = mColor;
        for (let mx = -160; mx < viewW + 200; mx += 160) {
          const px = mx - ((sim.camX * 0.18) % 160);
          ctx!.beginPath();
          ctx!.moveTo(px, 110);
          ctx!.lineTo(px + 80, 26);
          ctx!.lineTo(px + 160, 110);
          ctx!.closePath();
          ctx!.fill();
        }
      }

      // Helper to project & draw a flat ground rectangle in perspective (frustum-clipped for large open-world maps)
      function drawGroundQuad(
        wx: number,
        wy: number,
        w: number,
        h: number,
        fill: string,
        stroke?: string
      ) {
        const minX = Math.max(wx, sim.camX - 1550);
        const maxX = Math.min(wx + w, sim.camX + 1550);
        const minY = Math.max(wy, sim.camY - 1080);
        const maxY = Math.min(wy + h, sim.camY + 520);
        if (maxX <= minX || maxY <= minY) return;

        const tl = project(minX, minY, 0);
        const trP = project(maxX, minY, 0);
        const br = project(maxX, maxY, 0);
        const bl = project(minX, maxY, 0);
        if (Math.max(bl.sy, br.sy) < -60 || Math.min(tl.sy, trP.sy) > viewH + 60) return;

        ctx!.beginPath();
        ctx!.moveTo(tl.sx, tl.sy);
        ctx!.lineTo(trP.sx, trP.sy);
        ctx!.lineTo(br.sx, br.sy);
        ctx!.lineTo(bl.sx, bl.sy);
        ctx!.closePath();
        ctx!.fillStyle = fill;
        ctx!.fill();
        if (stroke) {
          ctx!.strokeStyle = stroke;
          ctx!.lineWidth = 2;
          ctx!.stroke();
        }
      }

      // Draw World Cardboard Ground Plane
      drawGroundQuad(0, 0, z.width, z.height, hexStr(z.groundColor), "rgba(15,23,42,0.75)");

      // Subtle checkerboard pixel grid for spatial depth cues
      const tileStep = 64;
      const startX = Math.max(0, Math.floor((sim.camX - 920) / tileStep) * tileStep);
      const endX = Math.min(z.width, Math.ceil((sim.camX + 920) / tileStep) * tileStep);
      const startY = Math.max(0, Math.floor((sim.camY - 820) / tileStep) * tileStep);
      const endY = Math.min(z.height, Math.ceil((sim.camY + 480) / tileStep) * tileStep);

      for (let gx = startX; gx < endX; gx += tileStep) {
        for (let gy = startY; gy < endY; gy += tileStep) {
          if (((gx + gy) / tileStep) % 2 === 0) {
            drawGroundQuad(gx, gy, Math.min(tileStep, z.width - gx), Math.min(tileStep, z.height - gy), "rgba(255,255,255,0.04)");
          }
        }
      }

      // Draw Roads / Paths
      if (z.type !== "interior") {
        if (z.paths) {
          for (const p of z.paths) {
            drawGroundQuad(p.x, p.y, p.w, p.h, hexStr(z.pathColor), "rgba(120,53,15,0.25)");
          }
        } else {
          drawGroundQuad(z.width / 2 - 64, 0, 128, z.height, hexStr(z.pathColor));
          if (z.id === "forest_village") {
            drawGroundQuad(z.width / 2 - 64, 330, z.width / 2 + 64, 100, hexStr(z.pathColor));
          } else if (z.id === "cavern") {
            drawGroundQuad(0, 330, z.width / 2 + 64, 100, hexStr(z.pathColor));
          } else if (z.id === "gym_city") {
            drawGroundQuad(z.width / 2 - 64, 330, z.width / 2 + 64, 100, hexStr(z.pathColor));
          }
        }
      } else {
        // Interior room walls & themed rugs
        drawGroundQuad(0, 0, z.width, 48, "#1e293b");
        if (z.interiorKind === "pokecenter") {
          drawGroundQuad(240, 96, 320, 44, "rgba(244,63,94,0.92)", "#fda4af");
        } else if (z.interiorKind === "pokemart") {
          drawGroundQuad(170, 148, 180, 40, "rgba(2,132,199,0.9)", "#7dd3fc");
          drawGroundQuad(510, 170, 140, 180, "rgba(56,189,248,0.28)", "#0284c7");
        } else if (z.interiorKind === "gym") {
          drawGroundQuad(220, 195, 360, 210, "rgba(120,53,15,0.55)", "#f59e0b");
        } else if (z.interiorKind === "lab") {
          drawGroundQuad(230, 95, 340, 44, "rgba(13,148,136,0.92)", "#5eead4");
        } else if (z.interiorKind === "house") {
          drawGroundQuad(290, 240, 220, 140, "rgba(244,63,94,0.22)", "#fb7185");
        }
      }

      // Draw Regional Specialty Terrain Zones (beaches, festival stages, battle courts, docks, bridges, geoglyphs)
      for (const tz of z.terrainZones || []) {
        if (tz.kind === "sand") {
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#eab676", "#d4a373");
        } else if (tz.kind === "cobble" || tz.kind === "plaza") {
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, tz.kind === "plaza" ? "#cbd5e1" : "#d6ccc2", "#94a3b8");
          drawGroundQuad(tz.x + 8, tz.y + 8, Math.max(4, tz.w - 16), Math.max(4, tz.h - 16), "rgba(255,255,255,0.14)");
        } else if (tz.kind === "wood_stage") {
          // Iki Town raised Hawaiian ceremonial festival stage
          drawGroundQuad(tz.x + 4, tz.y + 8, tz.w, tz.h, "rgba(0,0,0,0.34)");
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#92400e", "#451a03");
          drawGroundQuad(tz.x + 8, tz.y + 8, Math.max(4, tz.w - 16), Math.max(4, tz.h - 16), "#b45309", "#f59e0b");
          const c = project(tz.x + tz.w / 2, tz.y + tz.h / 2, 0);
          ctx!.strokeStyle = "rgba(254, 240, 138, 0.75)";
          ctx!.lineWidth = 2;
          ctx!.beginPath();
          ctx!.ellipse(c.sx, c.sy, tz.w * 0.24 * c.scale, tz.h * 0.22 * c.scale, 0, 0, Math.PI * 2);
          ctx!.stroke();
        } else if (tz.kind === "battle_court") {
          // Postwick & Cabo Poco outdoor Trainer Battle Court with crisp white Poké Ball markings
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#b45309", "#f8fafc");
          drawGroundQuad(tz.x + 6, tz.y + 6, Math.max(4, tz.w - 12), Math.max(4, tz.h - 12), "#c2410c", "rgba(255,255,255,0.85)");
          const c = project(tz.x + tz.w / 2, tz.y + tz.h / 2, 0);
          ctx!.strokeStyle = "rgba(255,255,255,0.85)";
          ctx!.lineWidth = 2;
          ctx!.beginPath();
          ctx!.ellipse(c.sx, c.sy, tz.w * 0.16 * c.scale, tz.h * 0.2 * c.scale, 0, 0, Math.PI * 2);
          ctx!.stroke();
        } else if (tz.kind === "dock" || tz.kind === "bridge") {
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#9a5b25", "#451a03");
          const plankStep = 22;
          for (let px0 = tz.x + plankStep; px0 < tz.x + tz.w - 6; px0 += plankStep) {
            drawGroundQuad(px0, tz.y + 2, 2, Math.max(2, tz.h - 4), "rgba(69,26,3,0.45)");
          }
        } else if (tz.kind === "geoglyph") {
          // Turffield iconic ancient hillside chalk geoglyph
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#365314", "#84cc16");
          const c = project(tz.x + tz.w / 2, tz.y + tz.h / 2, 0);
          ctx!.strokeStyle = "rgba(248, 250, 252, 0.85)";
          ctx!.lineWidth = 3;
          ctx!.beginPath();
          ctx!.ellipse(c.sx, c.sy, tz.w * 0.28 * c.scale, tz.h * 0.22 * c.scale, 0, 0, Math.PI * 2);
          ctx!.stroke();
          ctx!.beginPath();
          ctx!.moveTo(c.sx - 24 * c.scale, c.sy - 8 * c.scale);
          ctx!.lineTo(c.sx, c.sy - 22 * c.scale);
          ctx!.lineTo(c.sx + 24 * c.scale, c.sy - 8 * c.scale);
          ctx!.stroke();
        } else if (tz.kind === "olive_field") {
          // Cortondo Olive Roll Arena
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#4d7c0f", "#bef264");
          drawGroundQuad(tz.x + 12, tz.y + 12, Math.max(4, tz.w - 24), Math.max(4, tz.h - 24), "#3f6212", "#fef08a");
        } else if (tz.kind === "rail_track") {
          // Oreburgh coal mine tracks
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#57534e", "#292524");
          drawGroundQuad(tz.x, tz.y + 6, tz.w, 3, "#cbd5e1");
          drawGroundQuad(tz.x, tz.y + Math.max(8, tz.h - 9), tz.w, 3, "#cbd5e1");
        }
      }

      // Draw Water Ponds with animated wave shimmer (bridges & docks rendered on top if needed)
      for (const w of z.waterPonds) {
        const wave = 0.78 + Math.sin(now * 0.003) * 0.1;
        drawGroundQuad(w.x, w.y, w.w, w.h, `rgba(2,132,199,${wave})`, "#38bdf8");
        const center = project(w.x + w.w * 0.5, w.y + w.h * 0.5, 0);
        const rippleR = ((now * 0.02) % 24) + 10;
        ctx!.strokeStyle = "rgba(224,242,254,0.45)";
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.ellipse(center.sx, center.sy, rippleR * center.scale, rippleR * 0.42 * center.scale, 0, 0, Math.PI * 2);
        ctx!.stroke();
      }

      // Re-draw wooden bridges & coastal docks above water ponds so players walk visibly across them
      for (const tz of z.terrainZones || []) {
        if (tz.kind === "bridge" || tz.kind === "dock") {
          drawGroundQuad(tz.x, tz.y, tz.w, tz.h, "#a16207", "#451a03");
          for (let px0 = tz.x + 20; px0 < tz.x + tz.w - 4; px0 += 20) {
            drawGroundQuad(px0, tz.y + 2, 2, Math.max(2, tz.h - 4), "rgba(69,26,3,0.45)");
          }
        }
      }

      // Draw Deep-Water Dive Spots
      sim.clickTargets = [];
      for (const ds of z.diveSpots || []) {
        const pulse = 0.55 + Math.sin(now * 0.005) * 0.2;
        drawGroundQuad(
          ds.x,
          ds.y,
          ds.w,
          ds.h,
          ds.isSurface ? `rgba(56,189,248,${pulse})` : `rgba(12,74,110,${pulse + 0.25})`,
          ds.isSurface ? "#bae6fd" : "#22d3ee"
        );
        const c = project(ds.x + ds.w / 2, ds.y + ds.h / 2, 0);
        const ring = ((now * 0.03) % 26) + 8;
        ctx!.strokeStyle = ds.isSurface ? "#e0f2fe" : "#38bdf8";
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.ellipse(c.sx, c.sy, ring * c.scale, ring * 0.45 * c.scale, 0, 0, Math.PI * 2);
        ctx!.stroke();

        ctx!.font = "bold 11px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = "#e0f2fe";
        ctx!.fillText(ds.label, c.sx, c.sy - 14 * c.scale);

        sim.clickTargets.push({
          x: c.sx - (ds.w * 0.5) * c.scale,
          y: c.sy - (ds.h * 0.5) * c.scale,
          w: ds.w * c.scale,
          h: ds.h * c.scale,
          onClick: () => callbacksRef.current.onDiveSpotInteract?.(ds),
        });
      }

      // Tall Grass / Coral Patches
      for (const g of z.tallGrass) {
        const patchFill =
          z.type === "underwater"
            ? "rgba(6,95,70,0.65)"
            : z.type === "cave"
            ? "rgba(67,56,202,0.75)"
            : "rgba(20,83,45,0.8)";
        const patchStroke =
          z.type === "underwater" ? "#2dd4bf" : z.type === "cave" ? "#818cf8" : "#4ade80";
        drawGroundQuad(g.x, g.y, g.w, g.h, patchFill, patchStroke);
        const labelPos = project(g.x + g.w / 2, g.y + 18, 0);
        ctx!.font = "bold 10px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = z.type === "underwater" ? "#99f6e4" : z.type === "cave" ? "#c7d2fe" : "#86efac";
        ctx!.fillText(
          z.type === "underwater" ? "REEF HABITAT" : z.type === "cave" ? "CRYSTAL PATCH" : "WILD BUSH ZONE",
          labelPos.sx,
          labelPos.sy
        );
      }

      // Flowers & Ledges
      for (const fl of z.flowers || []) {
        const fp = project(fl.x, fl.y, 0);
        const fSpr = getPixelSprite("environment", "flower_patch", { color: fl.color });
        if (fSpr) {
          const fw = 18 * fp.scale;
          const fh = 18 * fp.scale;
          ctx!.drawImage(fSpr, fp.sx - fw / 2, fp.sy - fh / 2, fw, fh);
        }
      }
      for (const lg of z.ledges || []) {
        // Raised classic Pokémon one-way ledge: south drop shadow + terraced cliff face + grassy top lip
        drawGroundQuad(lg.x + 3, lg.y + lg.h + 2, lg.w - 3, 10, "rgba(2, 6, 23, 0.36)");
        drawGroundQuad(lg.x, lg.y + 3, lg.w, lg.h, "#78350f", "#451a03");
        drawGroundQuad(lg.x + 2, lg.y + 4, lg.w - 4, Math.max(4, Math.round(lg.h * 0.42)), "#b45309");
        drawGroundQuad(lg.x, lg.y - 4, lg.w, 8, "#15803d", "#14532d");
        drawGroundQuad(lg.x + 2, lg.y - 3, lg.w - 4, 3, "#22c55e");
        // Terraced cliff notches indicating jump-off edge
        for (let nx = lg.x + 26; nx < lg.x + lg.w - 20; nx += 48) {
          drawGroundQuad(nx, lg.y + 7, 10, Math.max(4, lg.h - 6), "#451a03");
        }
      }

      // Fences
      for (const f of z.fences || []) {
        drawGroundQuad(f.x, f.y, f.w, Math.max(8, f.h || 8), "#92400e", "#451a03");
      }

      // Impassable Dense Bush/Forest Hedgerow Ground Base
      for (const hg of z.hedges || []) {
        drawGroundQuad(hg.x - 4, hg.y + 4, hg.w + 8, hg.h, "rgba(0,0,0,0.28)");
        drawGroundQuad(hg.x, hg.y, hg.w, hg.h, "#14532d", "#052e16");
        drawGroundQuad(hg.x + 4, hg.y + 4, Math.max(4, hg.w - 8), Math.max(4, hg.h - 8), "#166534");
      }

      // Zone Exits
      for (const ex of z.exits) {
        const pulse = 0.35 + Math.sin(now * 0.004) * 0.16;
        drawGroundQuad(ex.rect.x, ex.rect.y, ex.rect.w, ex.rect.h, `rgba(245,158,11,${pulse})`, "#fde047");
        const c = project(ex.rect.x + ex.rect.w / 2, ex.rect.y + ex.rect.h / 2, 0);
        ctx!.font = "bold 11px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = "#fef08a";
        ctx!.fillText(ex.label, c.sx, c.sy + 4);
      }

      // Collect all 2.5D Pop-Up Billboards for Back-to-Front Painter's Sort
      const billboards: RenderBillboard[] = [];

      function pushCardBillboard(
        id: string,
        wx: number,
        wy: number,
        drawW: number,
        drawH: number,
        popRadius: number,
        sprite: HTMLCanvasElement | HTMLImageElement | null,
        options?: {
          label?: string;
          labelColor?: string;
          highlightPrompt?: string;
          onClick?: () => void;
          wobbleX?: number;
          extraDraw?: (sx: number, sy: number, sc: number, pop: number) => void;
        }
      ) {
        const p = project(wx, wy, 0);
        if (p.dy > 520 || p.dy < -1020) return;
        if (p.sx < -220 || p.sx > viewW + 220) return;

        const dist = Math.hypot(sim.playerX - wx, sim.playerY - wy);
        const effectivePopRadius = z.type === "interior" ? popRadius : Math.max(popRadius, 680);
        const popTarget = dist < effectivePopRadius ? 1.0 : 0.14;
        const popVal = stepSpring(id, popTarget, dt);

        billboards.push({
          sortY: wy,
          draw: (c) => {
            const w = drawW * p.scale;
            const h = drawH * p.scale * popVal;
            const wobble = options?.wobbleX ?? 0;
            const sx = p.sx + wobble * p.scale;
            const sy = p.sy;

            // Cast paper shadow on ground plane
            c.fillStyle = "rgba(0,0,0,0.34)";
            c.beginPath();
            c.ellipse(sx + 6 * p.scale, sy, w * 0.42, Math.max(4, w * 0.13), 0, 0, Math.PI * 2);
            c.fill();

            // Subtle cardstock hinge crease line when unfolding
            if (popVal < 0.92) {
              c.strokeStyle = "rgba(255,255,255,0.45)";
              c.lineWidth = 2;
              c.beginPath();
              c.moveTo(sx - w * 0.4, sy);
              c.lineTo(sx + w * 0.4, sy);
              c.stroke();
            }

            if (sprite) {
              c.drawImage(sprite, Math.round(sx - w / 2), Math.round(sy - h), Math.round(w), Math.max(2, Math.round(h)));
            }

            options?.extraDraw?.(sx, sy, p.scale, popVal);

            if (options?.label && popVal > 0.6) {
              c.font = `bold ${Math.max(9, Math.round(10 * p.scale))}px monospace`;
              c.textAlign = "center";
              const tw = c.measureText(options.label).width + 8;
              c.fillStyle = "rgba(2,6,23,0.82)";
              c.fillRect(Math.round(sx - tw / 2), Math.round(sy - h - 16 * p.scale), Math.round(tw), Math.round(13 * p.scale));
              c.fillStyle = options.labelColor || "#fde68a";
              c.fillText(options.label, sx, sy - h - 6 * p.scale);
            }

            if (options?.highlightPrompt) {
              c.font = "bold 10px monospace";
              c.textAlign = "center";
              const pw = c.measureText(options.highlightPrompt).width + 10;
              c.fillStyle = "rgba(2,6,23,0.92)";
              c.fillRect(Math.round(sx - pw / 2), Math.round(sy - h - 32 * p.scale), Math.round(pw), 15);
              c.fillStyle = "#4ade80";
              c.fillText(options.highlightPrompt, sx, sy - h - 21 * p.scale);
            }

            if (options?.onClick) {
              sim.clickTargets.push({
                x: sx - w / 2,
                y: sy - h,
                w,
                h: Math.max(20, h),
                onClick: options.onClick,
              });
            }
          },
        });
      }

      // 1. Buildings (Pop-up diorama structures + clickable doors)
      for (const b of z.buildings) {
        const bSpr = getPixelSprite("buildings", b.style || "default", {
          roofColor: b.roofColor,
          wallColor: b.wallColor,
          label: b.label,
        });
        const locked = !checkBuildingAccess(
          b,
          stateRef.current.badgesCount,
          stateRef.current.storyFlags
        ).allowed;
        const dist = Math.hypot(sim.playerX - (b.x + b.w / 2), sim.playerY - (b.y + b.h));
        pushCardBillboard(
          `bld_${z.id}_${b.id}`,
          b.x + b.w / 2,
          b.y + b.h,
          Math.max(150, b.w),
          Math.max(118, b.h * 0.95),
          560,
          bSpr,
          {
            label: locked ? `${b.label} [LOCKED]` : b.label,
            labelColor: locked ? "#fca5a5" : "#ffffff",
            highlightPrompt:
              dist < 125
                ? locked
                  ? "Locked — Walk to Door / Click for Requirements"
                  : "Walk into Door / Click to Enter"
                : undefined,
            onClick: () => callbacksRef.current.onEnterBuilding(b),
            extraDraw: (sx, sy, sc, pop) => {
              const dw = b.doorRect.w * sc;
              const dh = 10 * sc;
              if (locked) {
                // Sealed crimson threshold + crisp padlock badge on locked Gym doors
                ctx!.fillStyle = "rgba(220,38,38,0.5)";
                ctx!.fillRect(
                  Math.round(sx - dw / 2),
                  Math.round(sy - dh * pop * 0.3),
                  Math.round(dw),
                  Math.round(dh)
                );
                const lockW = Math.max(12, Math.round(14 * sc));
                const lockH = Math.max(10, Math.round(11 * sc));
                const lx = Math.round(sx - lockW / 2);
                const ly = Math.round(sy - 24 * sc * pop);
                ctx!.strokeStyle = "#fde68a";
                ctx!.lineWidth = Math.max(1.5, 2 * sc);
                ctx!.beginPath();
                ctx!.arc(sx, ly, lockW * 0.32, Math.PI, 0);
                ctx!.stroke();
                ctx!.fillStyle = "#b91c1c";
                ctx!.fillRect(lx, ly, lockW, lockH);
                ctx!.strokeStyle = "#fef08a";
                ctx!.lineWidth = 1.2;
                ctx!.strokeRect(lx + 0.5, ly + 0.5, lockW - 1, lockH - 1);
              } else {
                // Glowing doorway threshold on open buildings
                ctx!.fillStyle = "rgba(254,240,138,0.45)";
                ctx!.fillRect(
                  Math.round(sx - dw / 2),
                  Math.round(sy - dh * pop * 0.3),
                  Math.round(dw),
                  Math.round(dh)
                );
              }
            },
          }
        );
      }

      // 2. Trees (respecting zone-specific regional flora)
      const treeKey = z.treeStyle
        ? `tree_${z.treeStyle}`
        : reg.id === "alola"
        ? "tree_palm"
        : reg.id === "paldea"
        ? "tree_olive"
        : reg.theme.ambientParticle === "sakura"
        ? "tree_sakura"
        : reg.theme.ambientParticle === "snow"
        ? "tree_snow"
        : z.biome === "sea"
        ? "tree_palm"
        : reg.id === "johto" || reg.id === "sinnoh"
        ? "tree_pine"
        : "tree_oak";
      for (let i = 0; i < z.trees.length; i++) {
        const t = z.trees[i];
        const sway = Math.sin(now * 0.002 + i * 1.1) * 2.2;
        const spr = getPixelSprite("environment", treeKey);
        pushCardBillboard(`tree_${z.id}_${i}`, t.x, t.y + 14, 62, 74, 520, spr, { wobbleX: sway });
      }

      // 2b. Iconic Regional Town Landmarks (Moving Truck, Fountains, Rhyhorn Paddock, Wooloo, Tiki Torches, etc.)
      for (const lm of z.landmarks || []) {
        const spr = getPixelSprite("environment", `landmark_${lm.kind}`);
        const sizeMap: Record<string, [number, number]> = {
          moving_truck: [96, 62],
          fountain: [78, 70],
          lighthouse: [68, 104],
          rhyhorn_paddock: [84, 62],
          wooloo_pasture: [72, 56],
          tiki_torch: [34, 58],
          standing_stone: [54, 76],
          mine_cart: [60, 48],
          streetlamp: [30, 66],
          archway: [84, 70],
          giant_olive: [56, 56],
          sprout_pillar: [40, 58],
          pier_post: [32, 46],
        };
        const [lw, lh] = sizeMap[lm.kind] || [56, 56];
        pushCardBillboard(`lm_${z.id}_${lm.id}`, lm.x, lm.y, lw, lh, 560, spr, {
          label: lm.label,
          labelColor: "#fde68a",
        });
      }

      // 3. Interactive Bushes, Coral & Kelp
      for (let i = 0; i < (z.bushes || []).length; i++) {
        const b = z.bushes![i];
        const bKey = `bush_${i}`;
        const rustleTs = sim.bushRustles.get(bKey) ?? 0;
        const elapsed = now - rustleTs;
        const rustleX = elapsed < 450 ? Math.sin(elapsed * 0.05) * 4.5 * (1 - elapsed / 450) : 0;
        const spr = getPixelSprite("environment", b.kind);
        pushCardBillboard(`b_${z.id}_${i}`, b.x, b.y, 40, 36, 450, spr, { wobbleX: rustleX });
      }

      // 3b. Solid Forest Hedgerow Canopies (dense impassable bush walls flanking Cut-tree gates)
      if ((z.hedges || []).length > 0) {
        const hedgeBushSpr = getPixelSprite("environment", "bush");
        const hedgeTreeSpr = getPixelSprite("environment", treeKey);
        for (let hi = 0; hi < z.hedges!.length; hi++) {
          const hg = z.hedges![hi];
          const isVertical = hg.h >= hg.w;
          const step = 36;
          if (isVertical) {
            const cx = hg.x + hg.w / 2;
            for (let wy = hg.y + 16, idx = 0; wy <= hg.y + hg.h - 10; wy += step, idx++) {
              const useTree = idx % 3 === 1;
              pushCardBillboard(
                `hg_${z.id}_${hi}_${idx}`,
                cx,
                wy,
                useTree ? 56 : 48,
                useTree ? 64 : 42,
                560,
                useTree ? hedgeTreeSpr : hedgeBushSpr
              );
            }
          } else {
            const cy = hg.y + hg.h / 2;
            for (let wx = hg.x + 16, idx = 0; wx <= hg.x + hg.w - 10; wx += step, idx++) {
              const useTree = idx % 3 === 1;
              pushCardBillboard(
                `hg_${z.id}_${hi}_${idx}`,
                wx,
                cy,
                useTree ? 56 : 48,
                useTree ? 64 : 42,
                560,
                useTree ? hedgeTreeSpr : hedgeBushSpr
              );
            }
          }
        }
      }

      // 4. Rocks & Crystals
      for (let i = 0; i < z.rocks.length; i++) {
        const r = z.rocks[i];
        const rKey = z.type === "cave" || z.type === "league" ? "crystal_cluster" : "rock";
        const spr = getPixelSprite("environment", rKey);
        pushCardBillboard(`rock_${z.id}_${i}`, r.x, r.y + 8, 42, 38, 480, spr);
      }

      // 5. Wind Turbines (New Bark Town)
      for (let i = 0; i < (z.windTurbines || []).length; i++) {
        const wt = z.windTurbines![i];
        const p = project(wt.x, wt.y + 45, 0);
        const popVal = stepSpring(`wt_${z.id}_${i}`, 1.0, dt);
        billboards.push({
          sortY: wt.y + 45,
          draw: (c) => {
            const poleH = 68 * p.scale * popVal;
            c.fillStyle = "#e2e8f0";
            c.fillRect(Math.round(p.sx - 3 * p.scale), Math.round(p.sy - poleH), Math.round(6 * p.scale), Math.round(poleH));
            c.save();
            c.translate(p.sx, p.sy - poleH);
            c.rotate(now * 0.0022);
            c.fillStyle = "#f8fafc";
            for (let b = 0; b < 3; b++) {
              c.rotate((Math.PI * 2) / 3);
              c.fillRect(-2 * p.scale, -24 * p.scale, 4 * p.scale, 24 * p.scale);
            }
            c.fillStyle = "#38bdf8";
            c.beginPath();
            c.arc(0, 0, 4 * p.scale, 0, Math.PI * 2);
            c.fill();
            c.restore();
          },
        });
      }

      // 6. Signs & Mailboxes
      for (const s of z.signs || []) {
        const spr = getPixelSprite("environment", s.kind);
        const dist = Math.hypot(sim.playerX - s.x, sim.playerY - s.y);
        const signNpc: WorldNpc = {
          id: s.id,
          name: s.kind === "mailbox" ? "Mailbox" : "Signpost",
          role: "Town Landmark",
          x: s.x,
          y: s.y,
          shirtColor: 0,
          hairColor: 0,
          action: { type: "dialogue", text: s.text },
        };
        pushCardBillboard(`sign_${z.id}_${s.id}`, s.x, s.y, 32, 34, 440, spr, {
          highlightPrompt: dist < 66 ? "[Space / Click] Read" : undefined,
          onClick: () => callbacksRef.current.onNpcInteract(signNpc),
        });
      }

      // 7. Treasures / Sunken Chests
      for (const trs of z.treasures || []) {
        if (stateRef.current.collectedTreasures.includes(trs.id)) continue;
        const spr = getPixelSprite("environment", "sunken_chest");
        const dist = Math.hypot(sim.playerX - trs.x, sim.playerY - trs.y);
        pushCardBillboard(`trs_${z.id}_${trs.id}`, trs.x, trs.y, 38, 32, 460, spr, {
          label: "Treasure",
          labelColor: "#facc15",
          highlightPrompt: dist < 62 ? `[Space] Open ${trs.label}` : undefined,
          onClick: () => callbacksRef.current.onTreasureCollect?.(trs),
        });
      }

      // 7b. Interactive HM Obstacles (Cut Trees, Strength Boulders, Rock Smash)
      for (const obs of z.obstacles || []) {
        if (stateRef.current.clearedObstacles.includes(obs.id)) continue;
        const p = project(obs.x, obs.y, 0);
        if (p.dy > 480 || p.dy < -750) continue;
        const dist = Math.hypot(sim.playerX - obs.x, sim.playerY - obs.y);
        billboards.push({
          sortY: obs.y,
          draw: (c) => {
            const sz = 36 * p.scale;
            c.fillStyle = "rgba(0,0,0,0.36)";
            c.beginPath();
            c.ellipse(p.sx, p.sy, sz * 0.45, sz * 0.16, 0, 0, Math.PI * 2);
            c.fill();

            if (obs.kind === "cut_tree") {
              c.fillStyle = "#166534";
              c.beginPath();
              c.arc(p.sx, p.sy - sz * 0.52, sz * 0.44, 0, Math.PI * 2);
              c.fill();
              c.fillStyle = "#4ade80";
              c.beginPath();
              c.arc(p.sx - sz * 0.1, p.sy - sz * 0.62, sz * 0.24, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = "#fde047";
              c.lineWidth = 2;
              c.beginPath();
              c.moveTo(p.sx - sz * 0.18, p.sy - sz * 0.66);
              c.lineTo(p.sx + sz * 0.18, p.sy - sz * 0.36);
              c.stroke();
            } else if (obs.kind === "strength_boulder") {
              c.fillStyle = "#475569";
              c.beginPath();
              c.arc(p.sx, p.sy - sz * 0.45, sz * 0.45, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = "#94a3b8";
              c.lineWidth = 2;
              c.stroke();
            } else {
              c.fillStyle = "#78350f";
              c.beginPath();
              c.arc(p.sx, p.sy - sz * 0.42, sz * 0.42, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = "#f59e0b";
              c.lineWidth = 2;
              c.beginPath();
              c.moveTo(p.sx - sz * 0.2, p.sy - sz * 0.55);
              c.lineTo(p.sx + sz * 0.05, p.sy - sz * 0.4);
              c.lineTo(p.sx + sz * 0.22, p.sy - sz * 0.25);
              c.stroke();
            }

            if (dist < 68) {
              const prompt = obs.requiredHm
                ? `[Space / Click] Use HM ${obs.requiredHm}`
                : `[Space / Click] ${obs.label}`;
              c.font = "bold 10px monospace";
              c.textAlign = "center";
              const pw = c.measureText(prompt).width + 10;
              c.fillStyle = "rgba(2,6,23,0.92)";
              c.fillRect(Math.round(p.sx - pw / 2), Math.round(p.sy - sz - 18), Math.round(pw), 15);
              c.fillStyle = "#fde047";
              c.fillText(prompt, p.sx, p.sy - sz - 7);
            }

            sim.clickTargets.push({
              x: p.sx - sz / 2,
              y: p.sy - sz,
              w: sz,
              h: sz,
              onClick: () => callbacksRef.current.onObstacleInteract?.(obs),
            });
          },
        });
      }

      // 7c. Static Overworld Encounters (Legendaries, Snorlax, Ghost Marowak, Mewtwo, etc.)
      for (const enc of z.staticEncounters || []) {
        if (stateRef.current.defeatedStatics.includes(enc.id)) continue;
        const p = project(enc.x, enc.y, 0);
        if (p.dy > 480 || p.dy < -750) continue;
        const img = getPokeApiImage(enc.dexId, false);
        const dist = Math.hypot(sim.playerX - enc.x, sim.playerY - enc.y);
        const bob = Math.sin(now * 0.005) * 4;
        billboards.push({
          sortY: enc.y,
          draw: (c) => {
            const sz = 68 * p.scale;
            const sy = p.sy - bob * p.scale;
            // Shimmering Legendary / Static Aura
            const pulse = 0.45 + Math.sin(now * 0.007) * 0.25;
            c.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
            c.lineWidth = 2.5;
            c.beginPath();
            c.ellipse(p.sx, p.sy, 26 * p.scale, 9 * p.scale, 0, 0, Math.PI * 2);
            c.stroke();

            if (img) {
              c.drawImage(img, Math.round(p.sx - sz / 2), Math.round(sy - sz), Math.round(sz), Math.round(sz));
            } else {
              c.fillStyle = "#facc15";
              c.beginPath();
              c.arc(p.sx, sy - 22 * p.scale, 18 * p.scale, 0, Math.PI * 2);
              c.fill();
            }

            const tag = `★ ${enc.name} (Lv.${enc.level})`;
            c.font = "bold 10px monospace";
            c.textAlign = "center";
            const tw = c.measureText(tag).width + 10;
            c.fillStyle = "rgba(2,6,23,0.88)";
            c.fillRect(Math.round(p.sx - tw / 2), Math.round(sy - sz - 14), Math.round(tw), 14);
            c.fillStyle = "#fde047";
            c.fillText(tag, p.sx, sy - sz - 4);

            if (dist < 82) {
              const prompt = enc.requiredItem
                ? `[Space / Click] Awaken / Challenge`
                : `[Space / Click] Challenge`;
              const pw = c.measureText(prompt).width + 10;
              c.fillStyle = "rgba(2,6,23,0.92)";
              c.fillRect(Math.round(p.sx - pw / 2), Math.round(sy - sz - 30), Math.round(pw), 14);
              c.fillStyle = "#4ade80";
              c.fillText(prompt, p.sx, sy - sz - 20);
            }

            sim.clickTargets.push({
              x: p.sx - sz / 2,
              y: sy - sz,
              w: sz,
              h: sz,
              onClick: () => callbacksRef.current.onStaticEncounter?.(enc),
            });
          },
        });
      }

      // 8. 3D Dynamax Dens with Skyward Energy Beams!
      for (const den of z.dynamaxDens || []) {
        const spr = getPixelSprite("environment", den.rareBeam ? "dynamax_den_rare" : "dynamax_den");
        const dist = Math.hypot(sim.playerX - den.x, sim.playerY - den.y);
        pushCardBillboard(`den_${z.id}_${den.id}`, den.x, den.y, 56, 40, 540, spr, {
          label: `★${den.stars} ${den.bossName} Den`,
          labelColor: den.rareBeam ? "#e879f9" : "#fda4af",
          highlightPrompt: dist < 72 ? `[Space / Click] Raid ★${den.stars} ${den.bossName}` : undefined,
          onClick: () => callbacksRef.current.onDynamaxDenInteract?.(den),
          extraDraw: (sx, sy, sc, pop) => {
            if (pop < 0.45) return;
            const beamW = (18 + Math.sin(now * 0.008) * 3) * sc;
            const beamH = 380 * sc * pop;
            const beamGrad = ctx!.createLinearGradient(sx, sy - 10 * sc, sx, sy - beamH);
            if (den.rareBeam) {
              beamGrad.addColorStop(0, "rgba(192,132,252,0.88)");
              beamGrad.addColorStop(0.5, "rgba(168,85,247,0.45)");
              beamGrad.addColorStop(1, "rgba(168,85,247,0)");
            } else {
              beamGrad.addColorStop(0, "rgba(251,113,133,0.88)");
              beamGrad.addColorStop(0.5, "rgba(225,29,72,0.45)");
              beamGrad.addColorStop(1, "rgba(225,29,72,0)");
            }
            ctx!.fillStyle = beamGrad;
            ctx!.fillRect(Math.round(sx - beamW / 2), Math.round(sy - beamH), Math.round(beamW), Math.round(beamH - 8 * sc));

            // Orbiting energy ring
            const ringY = sy - ((now * 0.09) % 140) * sc;
            ctx!.strokeStyle = den.rareBeam ? "#f5d0fe" : "#fecdd3";
            ctx!.lineWidth = 2;
            ctx!.beginPath();
            ctx!.ellipse(sx, ringY, beamW * 0.9, 5 * sc, 0, 0, Math.PI * 2);
            ctx!.stroke();
          },
        });
      }

      // 9. Visible Open-World Roaming Wild Pokémon (in bushes / routes / underwater)
      for (const mon of sim.roamingMons) {
        if (mon.cooldown > now) continue;
        const p = project(mon.x, mon.y, 0);
        if (p.dy > 480 || p.dy < -750) continue;
        const img = getPokeApiImage(mon.dexId, mon.shiny);
        const dist = Math.hypot(sim.playerX - mon.x, sim.playerY - mon.y);
        const hopY = Math.abs(Math.sin(mon.hopPhase)) * 5;

        billboards.push({
          sortY: mon.y,
          draw: (c) => {
            const size = 56 * p.scale;
            const sy = p.sy - hopY * p.scale;

            c.fillStyle = "rgba(0,0,0,0.36)";
            c.beginPath();
            c.ellipse(p.sx, p.sy, 15 * p.scale, 5 * p.scale, 0, 0, Math.PI * 2);
            c.fill();

            if (mon.shiny) {
              const starAngle = now * 0.005;
              c.fillStyle = "#facc15";
              for (let k = 0; k < 3; k++) {
                const ang = starAngle + (k * Math.PI * 2) / 3;
                c.fillRect(
                  Math.round(p.sx + Math.cos(ang) * 18 * p.scale),
                  Math.round(sy - size * 0.55 + Math.sin(ang) * 14 * p.scale),
                  3,
                  3
                );
              }
            }

            if (img) {
              c.save();
              c.translate(p.sx, sy);
              if (!mon.facingLeft) c.scale(-1, 1);
              c.drawImage(img, Math.round(-size / 2), Math.round(-size), Math.round(size), Math.round(size));
              c.restore();
            } else {
              c.fillStyle = mon.shiny ? "#facc15" : "#4ade80";
              c.beginPath();
              c.arc(p.sx, sy - 16 * p.scale, 13 * p.scale, 0, Math.PI * 2);
              c.fill();
            }

            if (dist < 140 || mon.shiny) {
              const tag = `${mon.shiny ? "★ " : ""}Lv.${mon.level} ${mon.name}`;
              c.font = "bold 10px monospace";
              c.textAlign = "center";
              const tw = c.measureText(tag).width + 8;
              c.fillStyle = "rgba(2,6,23,0.82)";
              c.fillRect(Math.round(p.sx - tw / 2), Math.round(sy - size - 10), Math.round(tw), 13);
              c.fillStyle = mon.shiny ? "#facc15" : "#86efac";
              c.fillText(tag, p.sx, sy - size);
            }

            sim.clickTargets.push({
              x: p.sx - size / 2,
              y: sy - size,
              w: size,
              h: size,
              onClick: () => triggerRoamingBattle(mon),
            });
          },
        });
      }

      // 10. NPCs (Professors, Villains, Gym Leaders, Champions, Townspeople)
      for (const npc of z.npcs) {
        const key = npc.spriteKey || "aide";
        const dir: SpriteDirection =
          npc.action.type === "trainer" && npc.action.facing ? npc.action.facing : "down";
        const spr = getPixelSprite("characters", key, {
          dir,
          frame: 0,
          shirtColor: npc.shirtColor,
          hairColor: npc.hairColor,
          hatColor: npc.hatColor,
        });
        const dist = Math.hypot(sim.playerX - npc.x, sim.playerY - npc.y);
        const isVillain = key.startsWith("villain_") || key.startsWith("grunt_");
        pushCardBillboard(`npc_${z.id}_${npc.id}`, npc.x, npc.y, 38, 50, 480, spr, {
          label: npc.name,
          labelColor: isVillain ? "#fca5a5" : "#fde68a",
          highlightPrompt: dist < 68 ? "[Space / Click] Interact" : undefined,
          onClick: () => callbacksRef.current.onNpcInteract(npc),
        });
      }

      // 11. Following Pokémon
      if (stateRef.current.leadPokemon && stateRef.current.followingEnabled !== false) {
        const mon = stateRef.current.leadPokemon;
        const p = project(sim.followerX, sim.followerY, 0);
        const scale = getFollowerScale(mon);
        const fImg = getPokeApiImage(mon.dexId, mon.shiny);
        const isFlying = mon.types.includes("Flying") || mon.ability === "Levitate";
        const bob = isFlying ? Math.sin(now * 0.006) * 6 + 6 : Math.abs(Math.sin(now * 0.008)) * 3;
        billboards.push({
          sortY: sim.followerY,
          draw: (c) => {
            const sz = 52 * scale * p.scale;
            c.fillStyle = "rgba(0,0,0,0.35)";
            c.beginPath();
            c.ellipse(p.sx, p.sy, 14 * p.scale, 5 * p.scale, 0, 0, Math.PI * 2);
            c.fill();
            if (fImg) {
              c.drawImage(fImg, Math.round(p.sx - sz / 2), Math.round(p.sy - sz - bob * p.scale), Math.round(sz), Math.round(sz));
            } else {
              c.fillStyle = mon.shiny ? "#facc15" : "#34d399";
              c.beginPath();
              c.arc(p.sx, p.sy - 16 * p.scale, 13 * p.scale, 0, Math.PI * 2);
              c.fill();
            }
            if (now < sim.followerEmoteUntil) {
              c.fillStyle = "rgba(255,255,255,0.95)";
              c.fillRect(Math.round(p.sx - 12), Math.round(p.sy - sz - 26), 24, 18);
              c.font = "bold 12px monospace";
              c.textAlign = "center";
              c.fillStyle = "#f43f5e";
              c.fillText("♥", p.sx, p.sy - sz - 13);
            }
            sim.clickTargets.push({
              x: p.sx - sz / 2,
              y: p.sy - sz - bob * p.scale,
              w: sz,
              h: sz,
              onClick: () => {
                sim.followerEmoteUntil = now + 1800;
                callbacksRef.current.onFollowerTalk(
                  getFollowerReaction(mon, z, sim.followerX, sim.followerY)
                );
              },
            });
          },
        });
      }

      // 12. Remote Online Players
      for (const rp of stateRef.current.onlinePlayers) {
        if (rp.region !== reg.id) continue;
        if (rp.zoneId && rp.zoneId !== z.id) continue;
        const rSpr = getPixelSprite("characters", "player", {
          dir: "down",
          frame: 0,
          trainer: {
            ...tr,
            name: rp.name,
            outfit: rp.outfit,
            hat: (rp.hat as TrainerCustomization["hat"]) || "none",
          },
        });
        pushCardBillboard(`remote_${rp.id}`, rp.x, rp.y, 38, 50, 500, rSpr, {
          label: rp.name,
          labelColor: "#93c5fd",
          onClick: () => callbacksRef.current.onOnlinePlayerClick?.(rp),
        });
      }

      // 13. Player Trainer Sprite (Walk / Let's Go Aerial Fly / Surf Mount / Dive)
      const onBridgeOrDock = (z.terrainZones || []).some(
        (tz) =>
          (tz.kind === "bridge" || tz.kind === "dock") &&
          sim.playerX >= tz.x &&
          sim.playerX <= tz.x + tz.w &&
          sim.playerY >= tz.y &&
          sim.playerY <= tz.y + tz.h
      );
      const inWater =
        !onBridgeOrDock &&
        (z.type === "sea" ||
          z.waterPonds.some(
            (w) => sim.playerX >= w.x && sim.playerX <= w.x + w.w && sim.playerY >= w.y && sim.playerY <= w.y + w.h
          ));
      const isSoaring =
        stateRef.current.isFlying &&
        z.type !== "interior" &&
        z.type !== "cave" &&
        z.type !== "underwater";
      const traversalMode: TraversalMode =
        z.type === "underwater" ? "dive" : !isSoaring && inWater ? "surf" : "walk";
      const playerSpr = getPixelSprite("characters", "player", {
        dir: sim.playerDir,
        frame: moved ? sim.walkFrame : 0,
        mode: traversalMode,
        trainer: tr,
      });
      const flyElevation = isSoaring ? 38 + Math.sin(now * 0.008) * 6 : 0;
      const totalElevation = flyElevation + (isSoaring ? 0 : sim.jumpZ);
      const pGroundProj = project(sim.playerX, sim.playerY, 0);
      const pProj = project(sim.playerX, sim.playerY, totalElevation);
      const flyMountImg =
        isSoaring && stateRef.current.flyMountDexId
          ? getPokeApiImage(stateRef.current.flyMountDexId, false)
          : null;
      const surfMountImg =
        !isSoaring && inWater && z.type !== "underwater" && stateRef.current.surfMountDexId
          ? getPokeApiImage(stateRef.current.surfMountDexId, false)
          : null;

      billboards.push({
        sortY: sim.playerY + (isSoaring ? 80 : sim.jumpZ > 0 ? 24 : 0),
        draw: (c) => {
          const w = 42 * pProj.scale;
          const h = 52.5 * pProj.scale;

          // Ground shadow (subtly shrinks during ledge jump height)
          const jumpShadowScale = sim.jumpZ > 0 ? Math.max(0.65, 1 - sim.jumpZ * 0.01) : 1;
          c.fillStyle = isSoaring || sim.jumpZ > 0 ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.4)";
          c.beginPath();
          c.ellipse(
            pGroundProj.sx,
            pGroundProj.sy,
            (isSoaring ? 22 : 14 * jumpShadowScale) * pGroundProj.scale,
            (isSoaring ? 7 : 5 * jumpShadowScale) * pGroundProj.scale,
            0,
            0,
            Math.PI * 2
          );
          c.fill();

          // Surfing wake & mount
          if (!isSoaring && inWater && z.type !== "underwater") {
            const ripple = 16 + Math.sin(now * 0.01) * 4;
            c.strokeStyle = "rgba(186, 230, 253, 0.7)";
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(pProj.sx, pProj.sy + 2, ripple * pProj.scale, 6 * pProj.scale, 0, 0, Math.PI * 2);
            c.stroke();
            if (surfMountImg) {
              const msz = 54 * pProj.scale;
              c.save();
              c.translate(pProj.sx, pProj.sy + 8 * pProj.scale);
              if (sim.playerDir === "right") c.scale(-1, 1);
              c.drawImage(surfMountImg, Math.round(-msz / 2), Math.round(-msz * 0.72), Math.round(msz), Math.round(msz));
              c.restore();
            }
          }

          // Let's Go Aerial Flying Mount
          if (isSoaring) {
            const msz = 64 * pProj.scale;
            if (flyMountImg) {
              c.save();
              c.translate(pProj.sx, pProj.sy + 14 * pProj.scale);
              if (sim.playerDir === "right") c.scale(-1, 1);
              c.drawImage(flyMountImg, Math.round(-msz / 2), Math.round(-msz * 0.8), Math.round(msz), Math.round(msz));
              c.restore();
            }
            // Wind streaks
            c.strokeStyle = "rgba(224, 242, 254, 0.65)";
            c.lineWidth = 1.5;
            const streakOff = (now * 0.14) % 30;
            c.beginPath();
            c.moveTo(pProj.sx - 26 * pProj.scale, pProj.sy - 8 + streakOff * 0.4);
            c.lineTo(pProj.sx - 44 * pProj.scale, pProj.sy - 4 + streakOff * 0.4);
            c.moveTo(pProj.sx + 26 * pProj.scale, pProj.sy - 12 - streakOff * 0.3);
            c.lineTo(pProj.sx + 44 * pProj.scale, pProj.sy - 8 - streakOff * 0.3);
            c.stroke();
          }

          if (playerSpr) {
            const riderOffsetY = isSoaring ? -14 * pProj.scale : surfMountImg ? -8 * pProj.scale : 0;
            c.drawImage(
              playerSpr,
              Math.round(pProj.sx - w / 2),
              Math.round(pProj.sy - h + riderOffsetY),
              Math.round(w),
              Math.round(h)
            );
          }

          const modePrefix = isSoaring ? "✈ " : !isSoaring && inWater && z.type !== "underwater" ? "≈ " : "";
          const nameLabel = `${modePrefix}${isChampion ? `★ ${tr.name}` : tr.name}`;
          c.font = "bold 10px monospace";
          c.textAlign = "center";
          const tw = c.measureText(nameLabel).width + 8;
          c.fillStyle = "rgba(0,0,0,0.68)";
          c.fillRect(Math.round(pProj.sx - tw / 2), Math.round(pProj.sy - h - 22), Math.round(tw), 13);
          c.fillStyle = isSoaring ? "#7dd3fc" : isChampion ? "#facc15" : "#ffffff";
          c.fillText(nameLabel, pProj.sx, pProj.sy - h - 12);
        },
      });

      // Painter's Sort & Render All Upright Pop-Up Cards
      billboards.sort((a, b) => a.sortY - b.sortY);
      for (const item of billboards) {
        item.draw(ctx!);
      }

      // Ambient & Burst Particles
      for (const pt of sim.particles) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.y < 0) pt.y = z.height;
        if (pt.x < 0) pt.x = z.width;
        if (pt.x > z.width) pt.x = 0;
        const pp = project(pt.x, pt.y, 18);
        ctx!.fillStyle = pt.color;
        ctx!.globalAlpha = 0.55;
        ctx!.fillRect(Math.round(pp.sx), Math.round(pp.sy), pt.size, pt.size);
        ctx!.globalAlpha = 1;
      }

      for (let i = sim.burstParticles.length - 1; i >= 0; i--) {
        const bp = sim.burstParticles[i];
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.vy += 0.05;
        bp.life = (bp.life ?? 20) - 1;
        const pp = project(bp.x, bp.y, 16);
        ctx!.fillStyle = bp.color;
        ctx!.fillRect(Math.round(pp.sx), Math.round(pp.sy), bp.size, bp.size);
        if (bp.life <= 0) sim.burstParticles.splice(i, 1);
      }

      // HM05 Flash Dark Cave Overlay (Rock Tunnel 1F / B1F)
      if (z.isDarkCave && !stateRef.current.unlockedHms.includes("Flash")) {
        const lightGrad = ctx!.createRadialGradient(
          pProj.sx,
          pProj.sy - 20,
          42,
          pProj.sx,
          pProj.sy - 20,
          210
        );
        lightGrad.addColorStop(0, "rgba(2, 6, 23, 0)");
        lightGrad.addColorStop(0.65, "rgba(2, 6, 23, 0.78)");
        lightGrad.addColorStop(1, "rgba(2, 6, 23, 0.96)");
        ctx!.fillStyle = lightGrad;
        ctx!.fillRect(0, 0, viewW, viewH);

        ctx!.font = "bold 11px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = "#fde68a";
        ctx!.fillText("Pitch-Dark Cave — Obtain HM05 Flash from Prof. Oak's Aide (Route 2) to illuminate!", viewW / 2, 72);
      }

      // Let's Go Aerial Flight Transition Overlay
      if (stateRef.current.flyTransition) {
        const ft = stateRef.current.flyTransition;
        ctx!.fillStyle = "rgba(14, 165, 233, 0.85)";
        ctx!.fillRect(0, 0, viewW, viewH);
        const mountImg = getPokeApiImage(ft.mountDexId, false);
        if (mountImg) {
          const bobY = Math.sin(now * 0.015) * 10;
          ctx!.drawImage(mountImg, Math.round(viewW / 2 - 56), Math.round(viewH / 2 - 64 + bobY), 112, 112);
        }
        ctx!.font = "bold 16px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = "#ffffff";
        ctx!.fillText(`✈ Soaring across Kanto to ${ft.targetName}...`, viewW / 2, viewH / 2 + 72);
      }

      // Trainer Line-of-Sight (!) Exclamation
      if (sim.exclamation && now < sim.exclamation.until) {
        const ep = project(sim.exclamation.x, sim.exclamation.y, 58);
        ctx!.fillStyle = "#dc2626";
        ctx!.fillRect(Math.round(ep.sx - 10), Math.round(ep.sy - 24), 20, 22);
        ctx!.font = "bold 16px monospace";
        ctx!.textAlign = "center";
        ctx!.fillStyle = "#facc15";
        ctx!.fillText("!", ep.sx, ep.sy - 7);
      }

      // Live Open-World Mini-Map Radar (Bottom-Right Corner for Outdoor / Forest / Cave / Sea Zones)
      if (z.type !== "interior" && viewW >= 540 && viewH >= 380) {
        const mapW = 160;
        const mapH = 112;
        const padX = 14;
        const padY = 46;
        const mx0 = viewW - mapW - padX;
        const my0 = viewH - mapH - padY;
        const innerX = mx0 + 6;
        const innerY = my0 + 18;
        const innerW = mapW - 12;
        const innerH = mapH - 24;
        const sxMap = innerW / Math.max(1, z.width);
        const syMap = innerH / Math.max(1, z.height);

        // Pixel-frame backing matching game UI
        ctx!.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx!.fillRect(mx0, my0, mapW, mapH);
        ctx!.strokeStyle = "#475569";
        ctx!.lineWidth = 2;
        ctx!.strokeRect(mx0 + 1, my0 + 1, mapW - 2, mapH - 2);

        // Header label
        ctx!.font = "bold 9px monospace";
        ctx!.textAlign = "left";
        ctx!.fillStyle = "#fde68a";
        ctx!.fillText("RADAR", mx0 + 7, my0 + 12);
        ctx!.textAlign = "right";
        ctx!.fillStyle = "#94a3b8";
        ctx!.fillText(`${Math.round(z.width / 100)}x${Math.round(z.height / 100)}`, mx0 + mapW - 7, my0 + 12);

        // Ground fill
        ctx!.fillStyle = hexStr(z.groundColor, 0.72);
        ctx!.fillRect(innerX, innerY, innerW, innerH);

        // Paths
        ctx!.fillStyle = hexStr(z.pathColor, 0.82);
        if (z.paths) {
          for (const p of z.paths) {
            ctx!.fillRect(innerX + p.x * sxMap, innerY + p.y * syMap, Math.max(2, p.w * sxMap), Math.max(2, p.h * syMap));
          }
        } else {
          ctx!.fillRect(innerX + (z.width / 2 - 64) * sxMap, innerY, Math.max(3, 128 * sxMap), innerH);
        }

        // Water ponds
        ctx!.fillStyle = "rgba(14, 165, 233, 0.85)";
        for (const w of z.waterPonds) {
          ctx!.fillRect(innerX + w.x * sxMap, innerY + w.y * syMap, Math.max(2, w.w * sxMap), Math.max(2, w.h * syMap));
        }

        // Wild habitats
        ctx!.fillStyle = z.type === "cave" ? "rgba(129, 140, 248, 0.7)" : "rgba(34, 197, 94, 0.65)";
        for (const g of z.tallGrass) {
          ctx!.fillRect(innerX + g.x * sxMap, innerY + g.y * syMap, Math.max(2, g.w * sxMap), Math.max(2, g.h * syMap));
        }

        // Impassable Hedgerows (dark emerald walls) & uncleared Cut trees (lime markers)
        if ((z.hedges || []).length > 0) {
          ctx!.fillStyle = "#052e16";
          for (const hg of z.hedges!) {
            ctx!.fillRect(
              innerX + hg.x * sxMap,
              innerY + hg.y * syMap,
              Math.max(3, hg.w * sxMap),
              Math.max(3, hg.h * syMap)
            );
          }
        }
        for (const obs of z.obstacles || []) {
          if (stateRef.current.clearedObstacles.includes(obs.id)) continue;
          ctx!.fillStyle = obs.kind === "cut_tree" ? "#4ade80" : "#a8a29e";
          ctx!.fillRect(innerX + obs.x * sxMap - 2, innerY + obs.y * syMap - 2, 4, 4);
        }

        // Buildings
        ctx!.fillStyle = "#f8fafc";
        for (const b of z.buildings) {
          ctx!.fillRect(innerX + b.x * sxMap, innerY + b.y * syMap, Math.max(3, b.w * sxMap), Math.max(3, b.h * syMap));
        }

        // Uncollected Treasures (gold dots)
        ctx!.fillStyle = "#f59e0b";
        for (const trItem of z.treasures || []) {
          if (stateRef.current.collectedTreasures.includes(trItem.id)) continue;
          ctx!.fillRect(innerX + trItem.x * sxMap - 1.5, innerY + trItem.y * syMap - 1.5, 3, 3);
        }

        // NPCs (cyan dots)
        ctx!.fillStyle = "#38bdf8";
        for (const npc of z.npcs) {
          ctx!.fillRect(innerX + npc.x * sxMap - 1.5, innerY + npc.y * syMap - 1.5, 3, 3);
        }

        // Static Encounters / Raid Dens (rose dots)
        ctx!.fillStyle = "#f43f5e";
        for (const se of z.staticEncounters || []) {
          if (stateRef.current.defeatedStatics.includes(se.id)) continue;
          ctx!.fillRect(innerX + se.x * sxMap - 2, innerY + se.y * syMap - 2, 4, 4);
        }
        for (const den of z.dynamaxDens || []) {
          ctx!.fillRect(innerX + den.x * sxMap - 2, innerY + den.y * syMap - 2, 4, 4);
        }

        // Exits (bright yellow markers)
        ctx!.fillStyle = "#facc15";
        for (const ex of z.exits) {
          ctx!.fillRect(
            innerX + ex.rect.x * sxMap,
            innerY + ex.rect.y * syMap,
            Math.max(4, ex.rect.w * sxMap),
            Math.max(3, ex.rect.h * syMap)
          );
        }

        // Pulsing Player Position Marker
        const pxMap = innerX + sim.playerX * sxMap;
        const pyMap = innerY + sim.playerY * syMap;
        const pulseR = 3.5 + Math.sin(now * 0.008) * 1.2;
        ctx!.fillStyle = "rgba(74, 222, 128, 0.45)";
        ctx!.beginPath();
        ctx!.arc(pxMap, pyMap, pulseR + 2, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = "#ffffff";
        ctx!.fillRect(Math.round(pxMap - 2), Math.round(pyMap - 2), 4, 4);
      }
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block pixelated cursor-pointer"
      aria-label="Pokémon World 2D/3D Pop-Up Overworld"
    />
  );
}
