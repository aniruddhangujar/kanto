"use client";

import React, { useEffect, useRef } from "react";
import { BattleGimmick, MoveCategory, PokemonType, TerrainType, WeatherType } from "@/types/pokemon";

export interface BattleVfxEvent {
  key: number;
  kind: "move" | "catch" | "gimmick";
  moveType?: PokemonType;
  moveId?: string;
  category?: MoveCategory;
  from: "player" | "enemy";
  gimmick?: BattleGimmick;
  caught?: boolean;
  isMaxMove?: boolean;
}

interface BattleVfxCanvasProps {
  vfxEvent: BattleVfxEvent | null;
  weather: WeatherType;
  terrain: TerrainType;
  onComplete?: () => void;
}

const LOGICAL_W = 320;
const LOGICAL_H = 160;

const TYPE_PALETTES: Record<PokemonType, [string, string, string]> = {
  Normal: ["#f8fafc", "#cbd5e1", "#94a3b8"],
  Fire: ["#fef08a", "#f97316", "#dc2626"],
  Water: ["#e0f2fe", "#38bdf8", "#0284c7"],
  Grass: ["#bbf7d0", "#4ade80", "#15803d"],
  Electric: ["#ffffff", "#facc15", "#eab308"],
  Ice: ["#ffffff", "#bae6fd", "#38bdf8"],
  Fighting: ["#fed7aa", "#f97316", "#b91c1c"],
  Poison: ["#f5d0fe", "#c084fc", "#7e22ce"],
  Ground: ["#fde68a", "#d97706", "#78350f"],
  Flying: ["#ffffff", "#bae6fd", "#64748b"],
  Psychic: ["#fbcfe8", "#f472b6", "#9333ea"],
  Bug: ["#ecfccb", "#a3e635", "#4d7c0f"],
  Rock: ["#e7e5e4", "#a8a29e", "#57534e"],
  Ghost: ["#ddd6fe", "#8b5cf6", "#4c1d95"],
  Dragon: ["#bae6fd", "#6366f1", "#be123c"],
  Dark: ["#cbd5e1", "#475569", "#0f172a"],
  Steel: ["#ffffff", "#cbd5e1", "#475569"],
  Fairy: ["#ffffff", "#f9a8d4", "#ec4899"],
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

export default function BattleVfxCanvas({
  vfxEvent,
  weather,
  terrain,
  onComplete,
}: BattleVfxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  const stateRef = useRef({ weather, terrain, vfxEvent });
  stateRef.current = { weather, terrain, vfxEvent };

  const animRef = useRef<{
    activeKey: number;
    startTime: number;
    duration: number;
    event: BattleVfxEvent | null;
    notified: boolean;
  }>({
    activeKey: -1,
    startTime: 0,
    duration: 560,
    event: null,
    notified: true,
  });

  useEffect(() => {
    if (!vfxEvent || vfxEvent.key === animRef.current.activeKey) return;
    animRef.current = {
      activeKey: vfxEvent.key,
      startTime: performance.now(),
      duration: vfxEvent.kind === "catch" ? 820 : vfxEvent.isMaxMove ? 680 : 560,
      event: vfxEvent,
      notified: false,
    };
  }, [vfxEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ambient particles for weather / terrain
    const ambient = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 29) % LOGICAL_W,
      y: (i * 19) % LOGICAL_H,
      speed: 1.1 + (i % 4) * 0.45,
    }));

    let rafId = 0;

    function drawAmbient(now: number, wType: WeatherType, tType: TerrainType) {
      if (wType === "rain") {
        for (const p of ambient) {
          p.x -= p.speed * 0.9;
          p.y += p.speed * 2.6;
          if (p.y > LOGICAL_H) p.y = 0;
          if (p.x < 0) p.x = LOGICAL_W;
          px(ctx!, p.x, p.y, 1, 6, "rgba(125, 211, 252, 0.55)");
        }
      } else if (wType === "snow") {
        for (const p of ambient) {
          p.x += Math.sin(now * 0.004 + p.y) * 0.35;
          p.y += p.speed * 0.7;
          if (p.y > LOGICAL_H) p.y = 0;
          px(ctx!, p.x, p.y, 2, 2, "rgba(224, 242, 254, 0.75)");
        }
      } else if (wType === "sun") {
        ctx!.fillStyle = "rgba(250, 204, 21, 0.08)";
        ctx!.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        for (let i = 0; i < 4; i++) {
          const sx = 35 + i * 75 + Math.sin(now * 0.002 + i) * 8;
          ctx!.fillStyle = "rgba(254, 240, 138, 0.14)";
          ctx!.beginPath();
          ctx!.moveTo(sx, 0);
          ctx!.lineTo(sx + 24, 0);
          ctx!.lineTo(sx + 65, LOGICAL_H);
          ctx!.lineTo(sx + 18, LOGICAL_H);
          ctx!.closePath();
          ctx!.fill();
        }
      }

      if (tType === "electric") {
        for (let i = 0; i < 6; i++) {
          const ex = ((i * 55 + now * 0.06) % LOGICAL_W);
          const ey = LOGICAL_H - 12 - (i % 3) * 6;
          px(ctx!, ex, ey, 6, 2, "#facc15");
          px(ctx!, ex + 3, ey - 3, 2, 4, "#ffffff");
        }
      } else if (tType === "grassy") {
        for (let i = 0; i < 8; i++) {
          const gx = ((i * 42 + now * 0.025) % LOGICAL_W);
          const gy = LOGICAL_H - 10 - ((i * 11) % 14);
          px(ctx!, gx, gy, 3, 2, "#4ade80");
        }
      }
    }

    function drawMoveAnimation(ev: BattleVfxEvent, t: number) {
      const mType: PokemonType = ev.moveType || "Normal";
      const [cLight, cMid, cDark] = TYPE_PALETTES[mType];

      const startX = ev.from === "player" ? 72 : 246;
      const startY = ev.from === "player" ? 116 : 52;
      const endX = ev.from === "player" ? 246 : 72;
      const endY = ev.from === "player" ? 52 : 116;
      const curX = startX + (endX - startX) * Math.min(1, t * 1.45);
      const curY = startY + (endY - startY) * Math.min(1, t * 1.45);
      const burstT = Math.max(0, (t - 0.45) / 0.55);

      // Dynamax giant crimson shock rings
      if (ev.isMaxMove) {
        const rMax = t * 72;
        ctx!.strokeStyle = "rgba(244, 63, 94, 0.75)";
        ctx!.lineWidth = 3;
        ctx!.beginPath();
        ctx!.arc(endX, endY, rMax, 0, Math.PI * 2);
        ctx!.stroke();
        px(ctx!, endX - 6, 0, 12, endY * Math.min(1, t * 2), "#fb7185");
      }

      if (mType === "Electric") {
        // Jagged branching pixel lightning
        const steps = 10;
        let lx = endX + (Math.sin(t * 42) * 8);
        let ly = 0;
        for (let s = 1; s <= steps; s++) {
          const nx = endX + Math.sin(s * 3.7 + t * 50) * 14 * (1 - s / 14);
          const ny = (endY / steps) * s;
          const minX = Math.min(lx, nx);
          const minY = Math.min(ly, ny);
          px(ctx!, minX - 1, minY, Math.abs(nx - lx) + 4, Math.abs(ny - ly) + 3, cMid);
          px(ctx!, minX, minY, Math.abs(nx - lx) + 2, Math.abs(ny - ly) + 2, cLight);
          lx = nx;
          ly = ny;
        }
        if (t > 0.35 && t < 0.55) {
          ctx!.fillStyle = "rgba(255,255,255,0.28)";
          ctx!.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
        }
      } else if (mType === "Fire") {
        // Intense blazing stream + rising pixel embers
        const count = 14;
        for (let i = 0; i < count; i++) {
          const pFrac = Math.max(0, Math.min(1, t * 1.6 - i * 0.04));
          const fx = startX + (endX - startX) * pFrac + Math.sin(i * 2.1 + t * 22) * 8;
          const fy = startY + (endY - startY) * pFrac + Math.cos(i * 1.9 + t * 20) * 6;
          const rad = 5 + (i % 3) * 3;
          px(ctx!, fx - rad, fy - rad, rad * 2, rad * 2, cDark);
          px(ctx!, fx - rad + 2, fy - rad + 2, rad * 2 - 4, rad * 2 - 4, cMid);
          px(ctx!, fx - 2, fy - 2, 4, 4, cLight);
        }
      } else if (mType === "Water") {
        // Sweeping pixel tidal wave & splash droplets
        for (let i = 0; i < 12; i++) {
          const pFrac = Math.max(0, Math.min(1, t * 1.5 - i * 0.035));
          const wx = startX + (endX - startX) * pFrac;
          const wy = startY + (endY - startY) * pFrac - Math.sin(pFrac * Math.PI) * 24;
          px(ctx!, wx - 6, wy - 4, 12, 8, cDark);
          px(ctx!, wx - 4, wy - 2, 8, 5, cMid);
          px(ctx!, wx - 2, wy - 3, 4, 2, cLight);
        }
      } else if (mType === "Grass") {
        // Razor leaf spiral + vine whip flash
        for (let i = 0; i < 10; i++) {
          const ang = t * 12 + i * 0.7;
          const lx = curX + Math.cos(ang) * 14;
          const ly = curY + Math.sin(ang) * 10;
          px(ctx!, lx - 4, ly - 2, 8, 4, cMid);
          px(ctx!, lx - 2, ly - 1, 4, 2, cLight);
        }
      } else if (mType === "Ice") {
        // Crystalline ice beam & shattering diamond shards
        for (let i = 0; i < 10; i++) {
          const frac = Math.min(1, t * 1.55) * (i / 10);
          const ix = startX + (endX - startX) * frac;
          const iy = startY + (endY - startY) * frac;
          px(ctx!, ix - 3, iy - 3, 6, 6, cMid);
          px(ctx!, ix - 1, iy - 1, 3, 3, cLight);
        }
      } else if (mType === "Dragon" || mType === "Steel") {
        // Triple crisp slash marks across defender
        if (t > 0.25) {
          const slashProg = Math.min(1, (t - 0.25) / 0.45);
          for (let s = -1; s <= 1; s++) {
            const len = 34 * slashProg;
            for (let k = 0; k < len; k += 3) {
              px(ctx!, endX - 18 + k + s * 8, endY - 18 + k - s * 4, 4, 4, cDark);
              px(ctx!, endX - 17 + k + s * 8, endY - 17 + k - s * 4, 2, 2, cLight);
            }
          }
        }
      } else if (mType === "Ground" || mType === "Rock") {
        // Erupting stone pillars & shockwaves beneath defender
        for (let i = -2; i <= 2; i++) {
          const pillarH = Math.sin(Math.min(1, t * 1.4) * Math.PI) * (28 - Math.abs(i) * 5);
          px(ctx!, endX + i * 11 - 4, endY + 18 - pillarH, 8, pillarH, cDark);
          px(ctx!, endX + i * 11 - 3, endY + 18 - pillarH, 5, pillarH * 0.7, cMid);
          px(ctx!, endX + i * 11 - 2, endY + 18 - pillarH, 3, 4, cLight);
        }
      } else if (mType === "Ghost" || mType === "Psychic" || mType === "Fairy") {
        // Concentric pulsing rings + orbiting stars/wisps
        for (let r = 0; r < 3; r++) {
          const ringR = ((t * 45 + r * 12) % 38) + 4;
          ctx!.strokeStyle = r % 2 === 0 ? cMid : cLight;
          ctx!.lineWidth = 2;
          ctx!.beginPath();
          ctx!.arc(curX, curY, ringR * 0.55, 0, Math.PI * 2);
          ctx!.stroke();
        }
        for (let k = 0; k < 6; k++) {
          const ang = t * 10 + (k * Math.PI) / 3;
          px(ctx!, curX + Math.cos(ang) * 16, curY + Math.sin(ang) * 16, 4, 4, cLight);
        }
      } else {
        // Kinetic impact projectile + starburst (Normal, Fighting, Dark, Poison, Flying, Bug)
        px(ctx!, curX - 7, curY - 7, 14, 14, cDark);
        px(ctx!, curX - 5, curY - 5, 10, 10, cMid);
        px(ctx!, curX - 2, curY - 2, 4, 4, cLight);
      }

      // Universal crisp impact burst at defender!
      if (burstT > 0) {
        const spread = burstT * 34;
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2 + burstT * 2;
          const bx = endX + Math.cos(ang) * spread;
          const by = endY + Math.sin(ang) * spread;
          px(ctx!, bx - 2, by - 2, 5, 5, k % 2 === 0 ? cLight : cMid);
        }
      }
    }

    function drawCatchAnimation(ev: BattleVfxEvent, t: number) {
      const startX = 76;
      const startY = 114;
      const endX = 246;
      const endY = 56;
      let bx = endX;
      let by = endY;
      let rot = 0;

      if (t < 0.35) {
        const f = t / 0.35;
        bx = startX + (endX - startX) * f;
        by = startY + (endY - startY) * f - Math.sin(f * Math.PI) * 44;
      } else {
        rot = Math.sin((t - 0.35) * 28) * 0.35;
      }

      ctx!.save();
      ctx!.translate(bx, by);
      ctx!.rotate(rot);
      px(ctx!, -7, -7, 14, 14, "#0f172a");
      px(ctx!, -6, -6, 12, 6, "#dc2626");
      px(ctx!, -6, 0, 12, 6, "#f8fafc");
      px(ctx!, -6, -1, 12, 2, "#0f172a");
      px(ctx!, -2, -2, 4, 4, "#ffffff");
      ctx!.restore();

      if (t > 0.72 && ev.caught) {
        for (let k = 0; k < 5; k++) {
          const ang = -Math.PI + (k / 4) * Math.PI;
          const sx = endX + Math.cos(ang) * 24;
          const sy = endY - 12 + Math.sin(ang) * 16;
          px(ctx!, sx - 2, sy - 2, 4, 4, "#facc15");
        }
      }
    }

    function drawGimmickAnimation(ev: BattleVfxEvent, t: number) {
      const cx = ev.from === "player" ? 72 : 246;
      const cy = ev.from === "player" ? 116 : 52;
      const color =
        ev.gimmick === "dynamax"
          ? "#fb7185"
          : ev.gimmick === "tera"
          ? "#22d3ee"
          : ev.gimmick === "zmove"
          ? "#facc15"
          : "#c084fc";
      for (let i = 0; i < 3; i++) {
        const rad = ((t * 60 + i * 16) % 54) + 6;
        ctx!.strokeStyle = color;
        ctx!.lineWidth = 3;
        ctx!.beginPath();
        ctx!.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    function loop(now: number) {
      rafId = requestAnimationFrame(loop);
      ctx!.imageSmoothingEnabled = false;
      ctx!.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

      drawAmbient(now, stateRef.current.weather, stateRef.current.terrain);

      const anim = animRef.current;
      if (anim.event && !anim.notified) {
        const t = Math.min(1, (now - anim.startTime) / anim.duration);
        if (anim.event.kind === "move") {
          drawMoveAnimation(anim.event, t);
        } else if (anim.event.kind === "catch") {
          drawCatchAnimation(anim.event, t);
        } else {
          drawGimmickAnimation(anim.event, t);
        }

        if (t >= 1) {
          anim.notified = true;
          anim.event = null;
          completeRef.current?.();
        }
      }
    }

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={LOGICAL_W}
      height={LOGICAL_H}
      className="pointer-events-none absolute inset-0 w-full h-full pixelated z-20"
    />
  );
}
