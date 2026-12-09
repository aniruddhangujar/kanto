"use client";

import React, { useEffect, useRef } from "react";
import { getPixelSprite, SpriteDirection } from "@/assets/pixelSpriteAtlas";
import { TrainerCustomization } from "@/types/pokemon";

interface TrainerSpritePreviewProps {
  trainer: TrainerCustomization;
  direction?: SpriteDirection;
  animateWalk?: boolean;
  scale?: number;
  className?: string;
}

export default function TrainerSpritePreview({
  trainer,
  direction = "down",
  animateWalk = false,
  scale = 3,
  className = "",
}: TrainerSpritePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameIdx = 0;
    const walkCycle = [0, 1, 0, 2];

    const renderFrame = (frame: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      const sprite = getPixelSprite("characters", "player", {
        dir: direction,
        frame,
        mode: "walk",
        trainer,
      });
      if (sprite) {
        // Subtle ground shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.ellipse(
          canvas.width / 2,
          canvas.height - Math.max(3, scale * 1.6),
          scale * 9,
          scale * 2.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
      }
    };

    renderFrame(0);

    if (!animateWalk) return;

    const timer = window.setInterval(() => {
      frameIdx = (frameIdx + 1) % walkCycle.length;
      renderFrame(walkCycle[frameIdx]);
    }, 220);

    return () => window.clearInterval(timer);
  }, [trainer, direction, animateWalk, scale]);

  const width = Math.round(32 * scale);
  const height = Math.round(40 * scale);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`pixelated block ${className}`}
    />
  );
}
