"use client";

import React, { useMemo, useState } from "react";
import { REGION_LIST } from "@/data/regions";
import { REGION_PROFESSORS } from "@/data/worldMaps";
import { getPokemonSpriteUrl, getSpeciesTemplate } from "@/data/pokemonCatalog";
import {
  ACCENT_PALETTE,
  ACCESSORY_OPTIONS,
  BAG_STYLE_OPTIONS,
  EYE_PALETTE,
  HAIR_PALETTE,
  HAIR_STYLE_OPTIONS,
  HAT_STYLE_OPTIONS,
  normalizeTrainerCustomization,
  OUTFIT_PALETTE,
  OUTFIT_STYLE_OPTIONS,
  PANTS_PALETTE,
  PRESET_DEFAULT_NAMES,
  randomizeTrainerLook,
  SHOE_PALETTE,
  SKIN_PALETTE,
  TRAINER_PROTAGONIST_PRESETS,
  TrainerProtagonistPreset,
} from "@/data/trainerPresets";
import { SpriteDirection } from "@/assets/pixelSpriteAtlas";
import TrainerSpritePreview from "@/components/TrainerSpritePreview";
import { RegionInfo, TrainerCustomization } from "@/types/pokemon";
import {
  Sparkles,
  ShieldAlert,
  Shuffle,
  ArrowLeft,
  Play,
  User,
  RotateCcw,
  RotateCw,
  Dices,
  Shirt,
  Palette,
  Users,
} from "lucide-react";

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

const DIRECTIONS: SpriteDirection[] = ["down", "right", "up", "left"];

export default function RegionSelector({
  initialTrainer,
  hasSavedGame = false,
  onLoadSave,
  onStart,
}: RegionSelectorProps) {
  const [step, setStep] = useState<"region" | "lab">("region");
  const [selectedRegion, setSelectedRegion] = useState<RegionInfo>(REGION_LIST[0]);
  const [selectedStarter, setSelectedStarter] = useState<number>(REGION_LIST[0].starters[0]);
  const [trainer, setTrainer] = useState<TrainerCustomization>(() =>
    normalizeTrainerCustomization(initialTrainer)
  );
  const [randomizer, setRandomizer] = useState(false);
  const [nuzlocke, setNuzlocke] = useState(false);

  // Quick Trainer Look UI state
  const [lookTab, setLookTab] = useState<"protagonists" | "wardrobe" | "colors">("protagonists");
  const [presetFilter, setPresetFilter] = useState<"game" | "anime" | "manga">("game");
  const [dirIdx, setDirIdx] = useState(0);
  const [animateWalk, setAnimateWalk] = useState(true);

  const handleRegionClick = (r: RegionInfo) => {
    setSelectedRegion(r);
    setSelectedStarter(r.starters[0]);
  };

  const applyPreset = (preset: TrainerProtagonistPreset) => {
    setTrainer((prev) => {
      const trimmed = prev.name.trim();
      const shouldAdoptPresetName =
        trimmed === "" || PRESET_DEFAULT_NAMES.has(trimmed.toLowerCase());
      return {
        ...preset.look,
        name: shouldAdoptPresetName ? preset.defaultName : prev.name,
      };
    });
  };

  const updateTrainerField = <K extends keyof TrainerCustomization>(
    key: K,
    value: TrainerCustomization[K]
  ) => {
    setTrainer((prev) => ({
      ...prev,
      [key]: value,
      presetId: key === "name" ? prev.presetId : "custom",
      canonOrigin: key === "name" ? prev.canonOrigin : "custom",
    }));
  };

  const filteredPresets = useMemo(
    () => TRAINER_PROTAGONIST_PRESETS.filter((p) => p.origin === presetFilter),
    [presetFilter]
  );

  const activePreset = useMemo(
    () => TRAINER_PROTAGONIST_PRESETS.find((p) => p.id === trainer.presetId) ?? null,
    [trainer.presetId]
  );

  const professorName = REGION_PROFESSORS[selectedRegion.id];

  const handleSpawn = () => {
    const cleanName = trainer.name.trim() || activePreset?.defaultName || "Red";
    onStart(
      selectedRegion,
      selectedStarter,
      { ...trainer, name: cleanName },
      { randomizer, nuzlocke }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950">
      <div className="max-w-5xl w-full pixel-frame rounded-xl p-6 space-y-5">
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
                      active
                        ? "bg-amber-500 text-slate-950 font-bold"
                        : "bg-slate-800/90 text-slate-200 hover:bg-slate-700"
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

            <div className="grid md:grid-cols-12 gap-5 items-start">
              {/* Quick Trainer Look — Protagonist Sprites & Full Wardrobe */}
              <div className="md:col-span-7 bg-slate-900/70 p-4 rounded-lg border border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                    <User className="w-4 h-4" /> Quick Trainer Look
                  </div>
                  <div className="flex items-center gap-1 bg-slate-950/90 p-0.5 rounded border border-slate-700 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setLookTab("protagonists")}
                      className={`px-2 py-1 rounded flex items-center gap-1 font-bold transition ${
                        lookTab === "protagonists"
                          ? "bg-amber-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Users className="w-3 h-3" /> Protagonists
                    </button>
                    <button
                      type="button"
                      onClick={() => setLookTab("wardrobe")}
                      className={`px-2 py-1 rounded flex items-center gap-1 font-bold transition ${
                        lookTab === "wardrobe"
                          ? "bg-amber-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Shirt className="w-3 h-3" /> Wardrobe
                    </button>
                    <button
                      type="button"
                      onClick={() => setLookTab("colors")}
                      className={`px-2 py-1 rounded flex items-center gap-1 font-bold transition ${
                        lookTab === "colors"
                          ? "bg-amber-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Palette className="w-3 h-3" /> Colors
                    </button>
                  </div>
                </div>

                {/* Live Pixel Sprite Stage + Editable Trainer Name */}
                <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4">
                  <div className="w-32 rounded-lg bg-slate-950 border border-slate-700 p-2 flex flex-col items-center justify-between shrink-0">
                    <div className="flex items-center justify-center pt-1">
                      <TrainerSpritePreview
                        trainer={trainer}
                        direction={DIRECTIONS[dirIdx]}
                        animateWalk={animateWalk}
                        scale={2.5}
                      />
                    </div>
                    <div className="w-full flex items-center justify-between gap-1 pt-1.5 border-t border-slate-800">
                      <button
                        type="button"
                        title="Turn left"
                        onClick={() => setDirIdx((i) => (i + 3) % 4)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAnimateWalk((v) => !v)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          animateWalk ? "bg-emerald-600/80 text-white" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {animateWalk ? "Walk" : "Idle"}
                      </button>
                      <button
                        type="button"
                        title="Turn right"
                        onClick={() => setDirIdx((i) => (i + 1) % 4)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <RotateCw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 w-full space-y-2.5 text-xs">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="trainer-name-input" className="text-[11px] text-slate-300 font-bold">
                          Trainer Name
                        </label>
                        <button
                          type="button"
                          onClick={() => setTrainer((prev) => randomizeTrainerLook(prev.name))}
                          className="text-[10px] text-sky-300 hover:text-sky-200 flex items-center gap-1"
                        >
                          <Dices className="w-3 h-3" /> Randomize Look
                        </button>
                      </div>
                      <input
                        id="trainer-name-input"
                        type="text"
                        value={trainer.name}
                        maxLength={16}
                        placeholder="Enter your trainer name..."
                        autoComplete="off"
                        onChange={(e) => updateTrainerField("name", e.target.value)}
                        className="w-full select-text bg-slate-950 border border-slate-600 focus:border-amber-400 focus:outline-none rounded px-2.5 py-1.5 text-white placeholder:text-slate-500"
                      />
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 rounded p-2 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300">
                          {activePreset ? activePreset.label : "Custom Trainer"}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {activePreset ? activePreset.series : "Custom Style"}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {activePreset
                          ? activePreset.tagline
                          : `${
                              OUTFIT_STYLE_OPTIONS.find((o) => o.id === trainer.outfitStyle)?.label ??
                              "Kanto Vest"
                            } • ${
                              HAT_STYLE_OPTIONS.find((h) => h.id === trainer.hat)?.label ?? "Cap"
                            } • ${
                              HAIR_STYLE_OPTIONS.find((h) => h.id === trainer.hairStyle)?.label ?? "Spiky"
                            }`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tab Content */}
                {lookTab === "protagonists" && (
                  <div className="space-y-2.5 pt-1 border-t border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">Mainline Protagonist Sprites:</span>
                      <div className="flex gap-1">
                        {(
                          [
                            { id: "game", label: "Games (10)" },
                            { id: "anime", label: "Anime (6)" },
                            { id: "manga", label: "Manga (6)" },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setPresetFilter(f.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                              presetFilter === f.id
                                ? "bg-sky-500 text-slate-950"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                      {filteredPresets.map((preset) => {
                        const isSelected = trainer.presetId === preset.id;
                        const previewTrainer: TrainerCustomization = {
                          name: preset.defaultName,
                          ...preset.look,
                        };
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            title={`${preset.label} (${preset.series}) — ${preset.tagline}`}
                            className={`p-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition ${
                              isSelected
                                ? "bg-amber-500/20 border-amber-400 ring-1 ring-amber-400"
                                : "bg-slate-950/80 border-slate-700 hover:border-slate-500 hover:bg-slate-800/80"
                            }`}
                          >
                            <TrainerSpritePreview
                              trainer={previewTrainer}
                              direction="down"
                              animateWalk={false}
                              scale={1.5}
                            />
                            <span className="text-[10px] font-bold text-white truncate w-full text-center">
                              {preset.label}
                            </span>
                            <span className="text-[9px] text-slate-400 truncate w-full text-center">
                              {preset.series.split(" ")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {lookTab === "wardrobe" && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800 text-xs">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Outfit Style</label>
                      <select
                        value={trainer.outfitStyle ?? "kanto_vest"}
                        onChange={(e) =>
                          updateTrainerField(
                            "outfitStyle",
                            e.target.value as TrainerCustomization["outfitStyle"]
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-white text-[11px]"
                      >
                        {OUTFIT_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Hat / Headgear</label>
                      <select
                        value={trainer.hat}
                        onChange={(e) =>
                          updateTrainerField("hat", e.target.value as TrainerCustomization["hat"])
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-white text-[11px]"
                      >
                        {HAT_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Hairstyle</label>
                      <select
                        value={trainer.hairStyle}
                        onChange={(e) =>
                          updateTrainerField(
                            "hairStyle",
                            e.target.value as TrainerCustomization["hairStyle"]
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-white text-[11px]"
                      >
                        {HAIR_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Bag / Pack</label>
                      <select
                        value={trainer.bag}
                        onChange={(e) =>
                          updateTrainerField("bag", e.target.value as TrainerCustomization["bag"])
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-white text-[11px]"
                      >
                        {BAG_STYLE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Accessory</label>
                      <select
                        value={trainer.accessory ?? "none"}
                        onChange={(e) =>
                          updateTrainerField(
                            "accessory",
                            e.target.value as TrainerCustomization["accessory"]
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-white text-[11px]"
                      >
                        {ACCESSORY_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(trainer.cheekMarks)}
                          onChange={(e) => updateTrainerField("cheekMarks", e.target.checked)}
                          className="accent-amber-400"
                        />
                        <span>Z-Cheek Marks</span>
                      </label>
                    </div>
                  </div>
                )}

                {lookTab === "colors" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-800 text-[11px]">
                    <div>
                      <span className="text-slate-400 block mb-1">Skin Tone</span>
                      <div className="flex flex-wrap gap-1.5">
                        {SKIN_PALETTE.map((s) => (
                          <button
                            key={s.hex}
                            type="button"
                            title={s.name}
                            onClick={() => updateTrainerField("skin", s.hex)}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.skin === s.hex ? "border-white scale-110 ring-1 ring-amber-400" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: s.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Hair Color</span>
                      <div className="flex flex-wrap gap-1.5">
                        {HAIR_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("hairColor", c)}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.hairColor === c ? "border-white scale-110 ring-1 ring-amber-400" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Outfit Color</span>
                      <div className="flex flex-wrap gap-1.5">
                        {OUTFIT_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("outfit", c)}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.outfit === c ? "border-white scale-110 ring-1 ring-amber-400" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Accent / Trim</span>
                      <div className="flex flex-wrap gap-1.5">
                        {ACCENT_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("accentColor", c)}
                            className={`w-5 h-5 rounded-full border ${
                              (trainer.accentColor ?? "#f8fafc") === c
                                ? "border-white scale-110 ring-1 ring-amber-400"
                                : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Hat Color</span>
                      <div className="flex flex-wrap gap-1.5">
                        {OUTFIT_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("hatColor", c)}
                            className={`w-5 h-5 rounded-full border ${
                              (trainer.hatColor ?? "#dc2626") === c
                                ? "border-white scale-110 ring-1 ring-amber-400"
                                : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Pants / Skirt</span>
                      <div className="flex flex-wrap gap-1.5">
                        {PANTS_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("pantsColor", c)}
                            className={`w-5 h-5 rounded-full border ${
                              (trainer.pantsColor ?? "#1e3a8a") === c
                                ? "border-white scale-110 ring-1 ring-amber-400"
                                : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Shoes</span>
                      <div className="flex flex-wrap gap-1.5">
                        {SHOE_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("shoes", c)}
                            className={`w-5 h-5 rounded-full border ${
                              trainer.shoes === c ? "border-white scale-110 ring-1 ring-amber-400" : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-1">Eye Color</span>
                      <div className="flex flex-wrap gap-1.5">
                        {EYE_PALETTE.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateTrainerField("eyeColor", c)}
                            className={`w-5 h-5 rounded-full border ${
                              (trainer.eyeColor ?? "#1e293b") === c
                                ? "border-white scale-110 ring-1 ring-amber-400"
                                : "border-slate-600"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Starter Selection */}
              <div className="md:col-span-5 bg-slate-900/70 p-4 rounded-lg border border-slate-700 space-y-3">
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
                        type="button"
                        onClick={() => setSelectedStarter(dexId)}
                        className={`pixel-btn p-2.5 rounded-lg flex flex-col items-center ${
                          isSelected
                            ? "bg-emerald-600/80 ring-2 ring-emerald-300"
                            : "bg-slate-800 hover:bg-slate-700"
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
                type="button"
                onClick={() => setStep("region")}
                className="pixel-btn bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change Region
              </button>
              <button
                type="button"
                onClick={handleSpawn}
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
