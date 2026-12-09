"use client";

import React, { useEffect, useRef, useState } from "react";
import { chiptune } from "@/audio/chiptune";

interface PinballGameProps {
  onEarnMoney: (amount: number) => void;
  onUnlockBonusCatch: () => void;
  onLog: (msg: string) => void;
}

const W = 260;
const H = 330;

export default function PinballGame({
  onEarnMoney,
  onUnlockBonusCatch,
  onLog,
}: PinballGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [ballsLeft, setBallsLeft] = useState(3);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  const cbRef = useRef({ onEarnMoney, onUnlockBonusCatch, onLog });
  cbRef.current = { onEarnMoney, onUnlockBonusCatch, onLog };

  const gameRef = useRef({
    ballX: 238,
    ballY: 280,
    vx: 0,
    vy: 0,
    inLauncher: true,
    leftPressed: false,
    rightPressed: false,
    leftAngle: 0.45,
    rightAngle: -0.45,
    score: 0,
    balls: 3,
    bonusGiven: false,
    bumperFlash: [0, 0, 0],
    bumpers: [
      { x: 92, y: 108, r: 16, name: "⚡", color: "#facc15", pts: 150 },
      { x: 156, y: 108, r: 16, name: "🔴", color: "#ef4444", pts: 150 },
      { x: 124, y: 154, r: 15, name: "💎", color: "#38bdf8", pts: 200 },
    ],
  });

  const launchBall = () => {
    const g = gameRef.current;
    if (g.balls <= 0) {
      g.balls = 3;
      g.score = 0;
      g.bonusGiven = false;
      setScore(0);
      setBallsLeft(3);
      setBonusClaimed(false);
    }
    if (!g.inLauncher) return;
    chiptune.playBlip();
    g.inLauncher = false;
    g.vx = -2.3 - Math.random() * 1.1;
    g.vy = -8.6 - Math.random() * 1.2;
    cbRef.current.onLog("Pinball launched! Use [A / ←] and [D / →] or the buttons below!");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "a" || k === "arrowleft") gameRef.current.leftPressed = true;
      if (k === "d" || k === "arrowright") gameRef.current.rightPressed = true;
      if (k === " ") {
        e.preventDefault();
        launchBall();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "a" || k === "arrowleft") gameRef.current.leftPressed = false;
      if (k === "d" || k === "arrowright") gameRef.current.rightPressed = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      const g = gameRef.current;

      // Update flipper angles smoothly
      const targetL = g.leftPressed ? -0.52 : 0.46;
      const targetR = g.rightPressed ? 0.52 : -0.46;
      g.leftAngle += (targetL - g.leftAngle) * 0.42;
      g.rightAngle += (targetR - g.rightAngle) * 0.42;

      if (!g.inLauncher && g.balls > 0) {
        g.vy += 0.16; // Gravity
        g.ballX += g.vx;
        g.ballY += g.vy;
        g.vx *= 0.996;
        g.vy *= 0.996;

        // Playfield bounds
        const maxPlayX = 224;
        if (g.ballX < 14) {
          g.ballX = 14;
          g.vx = Math.abs(g.vx) * 0.85;
        } else if (g.ballX > maxPlayX) {
          g.ballX = maxPlayX;
          g.vx = -Math.abs(g.vx) * 0.85;
        }
        if (g.ballY < 18) {
          g.ballY = 18;
          g.vy = Math.abs(g.vy) * 0.85;
        }

        // Top curved deflection corners
        if (g.ballY < 56 && g.ballX < 46 && g.vx < 0) {
          g.vx += 0.45;
          g.vy += 0.35;
        }
        if (g.ballY < 56 && g.ballX > 194 && g.vx > 0) {
          g.vx -= 0.45;
          g.vy += 0.35;
        }

        // Bumper Collisions
        g.bumpers.forEach((b, idx) => {
          const dx = g.ballX - b.x;
          const dy = g.ballY - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < b.r + 7) {
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            g.ballX = b.x + nx * (b.r + 8);
            g.ballY = b.y + ny * (b.r + 8);
            g.vx = nx * 5.2;
            g.vy = ny * 5.2 - 0.8;
            g.bumperFlash[idx] = now + 150;
            g.score += b.pts;
            setScore(g.score);
            chiptune.playHit(true);
            if (!g.bonusGiven && g.score >= 1200) {
              g.bonusGiven = true;
              setBonusClaimed(true);
              cbRef.current.onEarnMoney(500);
              cbRef.current.onUnlockBonusCatch();
            }
          }
        });

        // Left & Right Flipper Collisions
        const checkFlipper = (fx: number, fy: number, len: number, angle: number, isLeft: boolean) => {
          const tipX = fx + Math.cos(angle) * (isLeft ? len : -len);
          const tipY = fy + Math.sin(angle) * len;
          const segDx = tipX - fx;
          const segDy = tipY - fy;
          const segLen2 = segDx * segDx + segDy * segDy || 1;
          const t = Math.max(0, Math.min(1, ((g.ballX - fx) * segDx + (g.ballY - fy) * segDy) / segLen2));
          const closestX = fx + t * segDx;
          const closestY = fy + t * segDy;
          const dist = Math.hypot(g.ballX - closestX, g.ballY - closestY);
          if (dist < 11) {
            g.ballY = closestY - 12;
            const activeKick = (isLeft ? g.leftPressed : g.rightPressed) ? 8.2 : 4.2;
            g.vy = -activeKick;
            g.vx = (isLeft ? 1 : -1) * (1.8 + t * 2.5);
            g.score += 30;
            setScore(g.score);
            chiptune.playBlip();
          }
        };
        checkFlipper(58, 286, 46, g.leftAngle, true);
        checkFlipper(180, 286, 46, -g.rightAngle, false);

        // Drain check
        if (g.ballY > H + 12) {
          g.balls -= 1;
          setBallsLeft(g.balls);
          g.inLauncher = true;
          g.ballX = 238;
          g.ballY = 280;
          g.vx = 0;
          g.vy = 0;
          if (g.balls <= 0) {
            const reward = Math.min(800, Math.floor(g.score / 8));
            if (reward > 0) cbRef.current.onEarnMoney(reward);
            cbRef.current.onLog(`🎮 Pinball Game Over! Final Score: ${g.score} (+₽${reward})!`);
          } else {
            cbRef.current.onLog(`Ball drained! ${g.balls} ball(s) remaining.`);
          }
        }
      }

      // Render Pixel Pinball Table
      ctx!.imageSmoothingEnabled = false;
      ctx!.fillStyle = "#172554";
      ctx!.fillRect(0, 0, W, H);

      // Table Checker Pattern
      ctx!.fillStyle = "#1e3a8a";
      for (let x = 12; x < 224; x += 24) {
        for (let y = 16; y < H - 16; y += 24) {
          if (((x + y) / 24) % 2 === 0) ctx!.fillRect(x, y, 22, 22);
        }
      }

      // Border & Plunger Lane
      ctx!.fillStyle = "#dc2626";
      ctx!.fillRect(0, 0, W, 10);
      ctx!.fillRect(0, 0, 10, H);
      ctx!.fillRect(W - 10, 0, 10, H);
      ctx!.fillStyle = "#64748b";
      ctx!.fillRect(224, 52, 6, H - 52);

      // Catch Bonus Target Zone Banner
      ctx!.fillStyle = g.bonusGiven ? "#14532d" : "#312e81";
      ctx!.fillRect(58, 28, 128, 24);
      ctx!.strokeStyle = g.bonusGiven ? "#4ade80" : "#facc15";
      ctx!.strokeRect(58, 28, 128, 24);
      ctx!.font = "bold 9px monospace";
      ctx!.textAlign = "center";
      ctx!.fillStyle = "#fef08a";
      ctx!.fillText(g.bonusGiven ? "BONUS MON UNLOCKED!" : "CATCH BONUS: 1,200", 122, 43);

      // Bumpers
      g.bumpers.forEach((b, idx) => {
        const lit = g.bumperFlash[idx] > now;
        ctx!.fillStyle = lit ? "#ffffff" : b.color;
        ctx!.beginPath();
        ctx!.arc(b.x, b.y, b.r + (lit ? 2 : 0), 0, Math.PI * 2);
        ctx!.fill();
        ctx!.strokeStyle = "#0f172a";
        ctx!.lineWidth = 3;
        ctx!.stroke();
        ctx!.font = "bold 12px monospace";
        ctx!.fillStyle = "#0f172a";
        ctx!.fillText(b.name, b.x, b.y + 4);
      });

      // Flippers
      const drawFlipper = (fx: number, fy: number, len: number, angle: number, isLeft: boolean) => {
        ctx!.save();
        ctx!.translate(fx, fy);
        ctx!.rotate(isLeft ? angle : -angle);
        ctx!.fillStyle = "#facc15";
        ctx!.fillRect(isLeft ? 0 : -len, -4, len, 8);
        ctx!.strokeStyle = "#78350f";
        ctx!.lineWidth = 2;
        ctx!.strokeRect(isLeft ? 0 : -len, -4, len, 8);
        ctx!.restore();
      };
      drawFlipper(58, 286, 46, g.leftAngle, true);
      drawFlipper(180, 286, 46, g.rightAngle, false);

      // Plunger spring
      ctx!.fillStyle = "#ef4444";
      ctx!.fillRect(233, 290, 12, 24);

      // Poké Ball Pixel Ball
      ctx!.fillStyle = "#0f172a";
      ctx!.fillRect(Math.round(g.ballX - 7), Math.round(g.ballY - 7), 14, 14);
      ctx!.fillStyle = "#dc2626";
      ctx!.fillRect(Math.round(g.ballX - 6), Math.round(g.ballY - 6), 12, 6);
      ctx!.fillStyle = "#ffffff";
      ctx!.fillRect(Math.round(g.ballX - 6), Math.round(g.ballY), 12, 6);
      ctx!.fillStyle = "#ffffff";
      ctx!.fillRect(Math.round(g.ballX - 2), Math.round(g.ballY - 2), 4, 4);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="rounded-xl border border-rose-500/30 bg-slate-800/70 p-4 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-rose-300">POKÉMON PINBALL ARCADE</span>
        <div className="flex gap-3 font-bold">
          <span className="text-amber-300">Score: {score}</span>
          <span className="text-emerald-300">Balls: {ballsLeft}</span>
          {bonusClaimed && <span className="text-cyan-300">★ Bonus!</span>}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2.5">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rounded-xl border-4 border-slate-950 pixelated shadow-2xl"
        />

        <div className="grid grid-cols-3 gap-2 w-full max-w-[270px]">
          <button
            onMouseDown={() => (gameRef.current.leftPressed = true)}
            onMouseUp={() => (gameRef.current.leftPressed = false)}
            onMouseLeave={() => (gameRef.current.leftPressed = false)}
            onTouchStart={() => (gameRef.current.leftPressed = true)}
            onTouchEnd={() => (gameRef.current.leftPressed = false)}
            className="pixel-btn bg-sky-600 active:bg-sky-400 text-white py-2.5 rounded-lg text-xs font-bold"
          >
            ◀ LEFT [A]
          </button>
          <button
            onClick={launchBall}
            className="pixel-btn bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 rounded-lg text-xs font-extrabold"
          >
            {ballsLeft <= 0 ? "NEW GAME" : "LAUNCH"}
          </button>
          <button
            onMouseDown={() => (gameRef.current.rightPressed = true)}
            onMouseUp={() => (gameRef.current.rightPressed = false)}
            onMouseLeave={() => (gameRef.current.rightPressed = false)}
            onTouchStart={() => (gameRef.current.rightPressed = true)}
            onTouchEnd={() => (gameRef.current.rightPressed = false)}
            className="pixel-btn bg-sky-600 active:bg-sky-400 text-white py-2.5 rounded-lg text-xs font-bold"
          >
            RIGHT [D] ▶
          </button>
        </div>
      </div>
    </div>
  );
}
