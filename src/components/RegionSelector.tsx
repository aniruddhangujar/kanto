"use client";

import React, { useState } from "react";
import { REGION_LIST } from "@/data/regions";
import { REGION_PROFESSORS } from "@/data/worldMaps";
import { getPokemonSpriteUrl, getSpeciesTemplate } from "@/data/pokemonCatalog";
import { RegionInfo, TrainerCustomization } from "@/types/pokemon";
import { Sparkles, ShieldAlert, Shuffle, ArrowLeft, Play, User } from "lucide-react";

interface RegionSelectorProps {
  initialTrainer: TrainerCustomization;
  hasSavedGame?: boolean;
  onLoadSave?: () => void;
  onStart: (
    region: RegionInfo,
    starterDexId: number,
    trainer: TrainerCustomization,
    options: { randomizer: boolean; nuzlocke: boolean }
  ) => void;
}

const SKIN_TONES = ["#fde68a", "#f5cba7", "#d4a373", "#8d5524"];
const OUTFIT_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#7c3aed", "#d97706"];
const HAT_OPTIONS: { id: TrainerCustomization["hat"]; label: string }[] = [
  { id: "red_cap", label: "Cap" },
  { id: "beanie", label: "Beanie" },
  { id: "sunhat", label: "Sunhat" },
  { id: "none", label: "No Hat" },
];

export default function RegionSelector({
  initialTrainer,
  hasSavedGame = false,
  onLoadSave,
  onStart,
}: RegionSelectorProps) {
  const [step, setStep] = useState<"region" | "lab">("region");
  const [selectedRegion, setSelectedRegion] = useState<RegionInfo>(REGION_LIST[0]);
  const [selectedStarter, setSelectedStarter] = useState<number>(REGION_LIST[0].starters[0]);
  const [trainer, setTrainer] = useState<TrainerCustomization>(initialTrainer);
  const [randomizer, setRandomizer] = useState(false);
  const [nuzlocke, setNuzlocke] = useState(false);

  const handleRegionClick = (r: RegionInfo) => {
    setSelectedRegion(r);
    setSelectedStarter(r.starters[0]);
  };

  const professorName = REGION_PROFESSORS[selectedRegion.id];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950">
      <div className="max-w-5xl w-full pixel-frame rounded-xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700 pb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-amber-300 tracking-wide flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              POKÉMON WORLD — HD-2D
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              {step === "region"
                ? "Step 1: Choose your starting region (Gen 1–9). Become Champion to unlock all 8 other regions!"
                : `Step 2: ${professorName}'s Lab — Customize your Trainer & choose your partner!`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasSavedGame && onLoadSave && (
              <button
                onClick={onLoadSave}
                className="pixel-btn bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded text-xs flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" /> Continue Saved Game
              </button>
            )}
            <button
              onClick={() => setRandomizer(!randomizer)}
              className={`pixel-btn px-3 py-1.5 rounded text-xs flex items-center gap-1.5 ${
                randomizer ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-300"
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              Randomizer: {randomizer ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setNuzlocke(!nuzlocke)}
              className={`pixel-btn px-3 py-1.5 rounded text-xs flex items-center gap-1.5 ${
                nuzlocke ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Nuzlocke: {nuzlocke ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {step === "region" ? (
          <>
            <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
              {REGION_LIST.map((r) => {
                const active = r.id === selectedRegion.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => handleRegionClick(r)}
                    className={`pixel-btn p-2 rounded text-center transition ${
                      active ? "bg-amber-500 text-slate-950 font-bold" : "bg-slate-800/90 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    <div className="text-[10px] opacity-80">Gen {r.generation}</div>
                    <div className="text-xs truncate">{r.name}</div>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-900/70 p-5 rounded-lg border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-amber-400">
                  Gen {selectedRegion.generation} • Starting Town: {selectedRegion.starterTown}
                </div>
                <h2 className="text-2xl font-bold text-white">{selectedRegion.name} Region</h2>
                <p className="text-xs text-slate-300">
                  First Route: <span className="text-emerald-300">{selectedRegion.routeName}</span> • Gym:{" "}
                  <span className="text-amber-300">{selectedRegion.gymName}</span> ({selectedRegion.gymLeader})
                </p>
                <p className="text-xs text-slate-400">
                  Researcher: <span className="text-sky-300">{professorName}</span> • Champion:{" "}
                  <span className="text-purple-300 font-semibold">{selectedRegion.championName}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {selectedRegion.starters.map((dexId) => (
                  <img
                    key={dexId}
                    src={getPokemonSpriteUrl(dexId)}
                    alt={getSpeciesTemplate(dexId).name}
                    className="w-14 h-14 pixelated bg-slate-800/80 rounded-lg p-1 border border-slate-700"
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setStep("lab")}
                className="pixel-btn bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-lg text-sm"
              >
                Visit {professorName}&apos;s Lab →
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-lg p-3 text-xs text-indigo-100">
              <span className="font-bold text-amber-300">{professorName}:</span> &ldquo;Welcome to the world of Pokémon!
              Tell me your name, pick your style, and choose your first partner in{" "}
              <span className="text-emerald-300 font-bold">{selectedRegion.starterTown}</span>!&rdquo;
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-start">
              {/* Quick Trainer Look */}
              <div className="bg-slate-900/70 p-4 rounded-lg border border-slate-700 space-y-3">
                <div className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                  <User className="w-4 h-4" /> Quick Trainer Look
                </div>
                <div className="flex items-center gap-4">
                  {/* Live Pixel Trainer Preview */}
                  <div className="w-20 h-24 rounded-lg bg-slate-950 border border-slate-700 flex flex-col items-center justify-center shrink-0">
                    {trainer.hat !== "none" && (
                      <div
                        className="w-7 h-2 rounded-t"
                        style={{ backgroundColor: trainer.hat === "crown" ? "#facc15" : "#dc2626" }}
                      />
                    )}
                    <div className="w-6 h-5 rounded-sm" style={{ backgroundColor: trainer.skin }} />
                    <div className="w-7 h-6 rounded-sm mt-0.5" style={{ backgroundColor: trainer.outfit }} />
                    <div className="w-6 h-2 rounded-b mt-0.5" style={{ backgroundColor: trainer.shoes }} />
                  </div>

                  <div className="flex-1 space-y-2 text-xs">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Trainer Name</label>
                      <input
                        type="text"
                        value={trainer.name}
                        maxLength={14}
                        onChange={(e) => setTrainer({ ...trainer, name: e.target.value || "Red" })}
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Skin</span>
                      <div className="flex gap-1.5">
                        {SKIN_TONES.map((c) => (
                          <button
                            key={c}
                            onClick={() => setTrainer({ ...trainer, skin: c })}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.skin === c ? "border-white scale-110" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Outfit</span>
                      <div className="flex gap-1.5">
                        {OUTFIT_COLORS.map((c) => (
                          <button
                            key={c}
                            onClick={() => setTrainer({ ...trainer, outfit: c })}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.outfit === c ? "border-white scale-110" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {HAT_OPTIONS.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setTrainer({ ...trainer, hat: h.id })}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                        trainer.hat === h.id ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Starter Selection */}
              <div className="bg-slate-900/70 p-4 rounded-lg border border-slate-700 space-y-3">
                <div className="text-xs font-bold text-emerald-300">
                  Choose Your {selectedRegion.name} Starter Pokémon:
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {selectedRegion.starters.map((dexId) => {
                    const species = getSpeciesTemplate(dexId);
                    const isSelected = selectedStarter === dexId;
                    return (
                      <button
                        key={dexId}
                        onClick={() => setSelectedStarter(dexId)}
                        className={`pixel-btn p-2.5 rounded-lg flex flex-col items-center ${
                          isSelected ? "bg-emerald-600/80 ring-2 ring-emerald-300" : "bg-slate-800 hover:bg-slate-700"
                        }`}
                      >
                        <img
                          src={getPokemonSpriteUrl(dexId)}
                          alt={species.name}
                          className="w-16 h-16 pixelated"
                        />
                        <span className="text-xs font-bold text-white">{species.name}</span>
                        <span className="text-[10px] text-slate-200">{species.types.join("/")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep("region")}
                className="pixel-btn bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change Region
              </button>
              <button
                onClick={() => onStart(selectedRegion, selectedStarter, trainer, { randomizer, nuzlocke })}
                className="pixel-btn bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-lg text-sm"
              >
                Spawn in {selectedRegion.starterTown} →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
