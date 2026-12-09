"use client";

import React, { useEffect, useRef, useState } from "react";
import { chiptune } from "@/audio/chiptune";

interface PixelSlotsGameProps {
  money: number;
  onUpdateMoney: (nextMoney: number) => void;
  onLog: (msg: string) => void;
}

type SymbolId = "seven" | "pikachu" | "masterball" | "pokeball" | "star" | "berry";

interface SlotSymbol {
  id: SymbolId;
  label: string;
  bg: string;
  fg: string;
  triplePayout: number;
}

const SYMBOLS: SlotSymbol[] = [
  { id: "seven", label: "7", bg: "#7f1d1d", fg: "#facc15", triplePayout: 2500 },
  { id: "masterball", label: "MB", bg: "#581c87", fg: "#f472b6", triplePayout: 1500 },
  { id: "pikachu", label: "⚡", bg: "#713f12", fg: "#fde047", triplePayout: 1000 },
  { id: "pokeball", label: "PB", bg: "#991b1b", fg: "#ffffff", triplePayout: 650 },
  { id: "star", label: "★", bg: "#1e3a8a", fg: "#38bdf8", triplePayout: 450 },
  { id: "berry", label: "🍓", bg: "#14532d", fg: "#4ade80", triplePayout: 300 },
];

function drawSymbolIcon(ctx: CanvasRenderingContext2D, sym: SymbolId, x: number, y: number, w: number, h: number) {
  ctx.imageSmoothingEnabled = false;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (sym === "seven") {
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(cx - 14, cy - 16, 28, 7);
    ctx.fillRect(cx + 4, cy - 10, 9, 8);
    ctx.fillRect(cx - 2, cy - 2, 9, 8);
    ctx.fillRect(cx - 6, cy + 6, 9, 10);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(cx - 12, cy - 14, 24, 3);
  } else if (sym === "pokeball" || sym === "masterball") {
    const top = sym === "masterball" ? "#9333ea" : "#dc2626";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(cx - 14, cy - 14, 28, 28);
    ctx.fillStyle = top;
    ctx.fillRect(cx - 12, cy - 12, 24, 11);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(cx - 12, cy + 1, 24, 11);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(cx - 12, cy - 1, 24, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
    if (sym === "masterball") {
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(cx - 10, cy - 10, 4, 4);
      ctx.fillRect(cx + 6, cy - 10, 4, 4);
    }
  } else if (sym === "pikachu") {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(cx - 2, cy - 15, 10, 8);
    ctx.fillRect(cx - 8, cy - 7, 14, 7);
    ctx.fillRect(cx - 4, cy, 12, 6);
    ctx.fillRect(cx - 9, cy + 6, 9, 10);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 2, cy - 5, 5, 3);
  } else if (sym === "star") {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(cx - 4, cy - 15, 8, 30);
    ctx.fillRect(cx - 15, cy - 4, 30, 8);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(cx - 8, cy - 8, 16, 16);
  } else {
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(cx - 6, cy - 14, 12, 6);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(cx - 11, cy - 8, 22, 20);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(cx - 7, cy - 4, 6, 6);
  }
}

export default function PixelSlotsGame({ money, onUpdateMoney, onLog }: PixelSlotsGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spinning, setSpinning] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [reelIdx, setReelIdx] = useState<[number, number, number]>([0, 2, 3]);
  const [jackpotFlash, setJackpotFlash] = useState(false);

  const animRef = useRef({
    spinning: [false, false, false] as [boolean, boolean, boolean],
    offsets: [0, 2, 3] as [number, number, number],
    money,
  });
  animRef.current.money = money;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    function render(now: number) {
      rafId = requestAnimationFrame(render);
      ctx!.imageSmoothingEnabled = false;
      ctx!.fillStyle = "#0f172a";
      ctx!.fillRect(0, 0, 260, 136);

      // Marquee LEDs
      for (let i = 0; i < 13; i++) {
        const lit = Math.floor(now / 160 + i) % 2 === 0;
        ctx!.fillStyle = lit ? "#facc15" : "#451a03";
        ctx!.fillRect(8 + i * 19, 6, 10, 6);
      }

      // 3 Reel Windows
      for (let r = 0; r < 3; r++) {
        if (animRef.current.spinning[r]) {
          animRef.current.offsets[r] = (animRef.current.offsets[r] + 0.24) % SYMBOLS.length;
        }
        const rx = 18 + r * 78;
        const ry = 22;
        ctx!.fillStyle = "#1e293b";
        ctx!.fillRect(rx - 2, ry - 2, 68, 92);
        ctx!.fillStyle = "#020617";
        ctx!.fillRect(rx, ry, 64, 88);

        const idx = Math.floor(animRef.current.offsets[r]) % SYMBOLS.length;
        const frac = animRef.current.offsets[r] - Math.floor(animRef.current.offsets[r]);
        const prevIdx = (idx - 1 + SYMBOLS.length) % SYMBOLS.length;
        const nextIdx = (idx + 1) % SYMBOLS.length;

        const drawSlot = (sIdx: number, slotY: number, dim: boolean) => {
          const s = SYMBOLS[sIdx];
          ctx!.save();
          ctx!.beginPath();
          ctx!.rect(rx, ry, 64, 88);
          ctx!.clip();
          ctx!.fillStyle = s.bg;
          ctx!.globalAlpha = dim ? 0.45 : 1;
          ctx!.fillRect(rx + 2, slotY, 60, 44);
          drawSymbolIcon(ctx!, s.id, rx + 2, slotY, 60, 44);
          ctx!.restore();
        };

        const shiftY = frac * 44;
        drawSlot(prevIdx, ry - 22 + shiftY, true);
        drawSlot(idx, ry + 22 + shiftY - (animRef.current.spinning[r] ? 0 : 0), false);
        drawSlot(nextIdx, ry + 66 + shiftY, true);

        // Payline Marker
        ctx!.fillStyle = "rgba(250, 204, 21, 0.35)";
        ctx!.fillRect(rx, ry + 42, 64, 3);
      }

      // Center Payline indicator arrows
      ctx!.fillStyle = "#f43f5e";
      ctx!.fillRect(4, 62, 10, 6);
      ctx!.fillRect(246, 62, 10, 6);
    }

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const evaluateResult = (finalIndices: [number, number, number]) => {
    const [a, b, c] = finalIndices.map((i) => SYMBOLS[i]);
    let payout = 0;
    if (a.id === b.id && b.id === c.id) {
      payout = a.triplePayout;
    } else if (a.id === b.id || b.id === c.id || a.id === c.id) {
      payout = 120;
    }

    if (payout > 0) {
      chiptune.playHeal();
      setJackpotFlash(true);
      setTimeout(() => setJackpotFlash(false), 1200);
      onUpdateMoney(animRef.current.money + payout);
      onLog(
        a.id === b.id && b.id === c.id
          ? `🎰 TRIPLE ${a.label} JACKPOT! Won ₽${payout.toLocaleString()}!`
          : `✨ Pair match! Won ₽${payout}!`
      );
    } else {
      onLog("No payline match. Pull the lever again!");
    }
  };

  const handlePullLever = () => {
    const cost = 50;
    if (spinning.some(Boolean)) return;
    if (money < cost) {
      onLog("Not enough Pokédollars (₽50 per spin)!");
      return;
    }
    chiptune.playBlip();
    onUpdateMoney(money - cost);
    setJackpotFlash(false);
    animRef.current.spinning = [true, true, true];
    setSpinning([true, true, true]);
    onLog("Reels spinning! Hit STOP buttons or wait for auto-lock!");
  };

  const stopReel = (idx: 0 | 1 | 2) => {
    if (!animRef.current.spinning[idx]) return;
    chiptune.playBlip();
    const landed = Math.floor(animRef.current.offsets[idx]) % SYMBOLS.length;
    animRef.current.offsets[idx] = landed;
    animRef.current.spinning[idx] = false;
    const nextSpinning: [boolean, boolean, boolean] = [...animRef.current.spinning] as [boolean, boolean, boolean];
    const nextIndices: [number, number, number] = [
      Math.floor(animRef.current.offsets[0]) % SYMBOLS.length,
      Math.floor(animRef.current.offsets[1]) % SYMBOLS.length,
      Math.floor(animRef.current.offsets[2]) % SYMBOLS.length,
    ];
    setSpinning(nextSpinning);
    setReelIdx(nextIndices);
    if (!nextSpinning.some(Boolean)) {
      evaluateResult(nextIndices);
    }
  };

  const handleAutoStopAll = () => {
    if (!spinning.some(Boolean)) return;
    setTimeout(() => stopReel(0), 120);
    setTimeout(() => stopReel(1), 360);
    setTimeout(() => stopReel(2), 620);
  };

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 transition ${
        jackpotFlash ? "border-amber-400 bg-amber-950/30" : "border-amber-500/30 bg-slate-800/70"
      }`}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-amber-300">GAME CORNER • GOLDEN PIXEL SLOTS</span>
        <span className="text-slate-300">Bet: ₽50 • Bank: ₽{money.toLocaleString()}</span>
      </div>

      <div className="flex flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={260}
          height={136}
          className="w-full max-w-[340px] rounded-xl border-4 border-slate-950 bg-slate-950 pixelated shadow-inner"
        />

        <div className="grid grid-cols-3 gap-2 w-full max-w-[340px]">
          {([0, 1, 2] as const).map((r) => (
            <button
              key={r}
              disabled={!spinning[r]}
              onClick={() => stopReel(r)}
              className={`pixel-btn py-2 rounded-lg text-xs font-bold ${
                spinning[r]
                  ? "bg-rose-600 hover:bg-rose-500 text-white"
                  : "bg-slate-700 text-slate-400 opacity-60"
              }`}
            >
              {spinning[r] ? `STOP ${r + 1}` : SYMBOLS[reelIdx[r]].label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 w-full max-w-[340px]">
          <button
            disabled={spinning.some(Boolean)}
            onClick={handlePullLever}
            className="flex-1 pixel-btn bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 py-2.5 rounded-xl text-xs font-extrabold"
          >
            PULL LEVER (₽50)
          </button>
          <button
            disabled={!spinning.some(Boolean)}
            onClick={handleAutoStopAll}
            className="pixel-btn bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold"
          >
            AUTO STOP
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-[10px] text-center text-slate-300 bg-slate-950/70 p-2 rounded-lg">
        <span>7-7-7: ₽2,500</span>
        <span>MB-MB-MB: ₽1,500</span>
        <span>⚡-⚡-⚡: ₽1,000</span>
        <span>PB-PB-PB: ₽650</span>
        <span>★-★-★: ₽450</span>
        <span>Pair: ₽120</span>
      </div>
    </div>
  );
}
