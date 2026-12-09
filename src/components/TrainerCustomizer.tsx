"use client";

import React, { useMemo, useState } from "react";
import { PokemonCosmetics, PokemonInstance, TrainerCustomization } from "@/types/pokemon";
import {
  ACCENT_PALETTE,
  ACCESSORY_OPTIONS,
  BAG_STYLE_OPTIONS,
  EYE_PALETTE,
  HAIR_PALETTE,
  HAIR_STYLE_OPTIONS,
  HAT_STYLE_OPTIONS,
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
import {
  X,
  Sparkles,
  User,
  RotateCcw,
  RotateCw,
  Dices,
  Users,
  Shirt,
  Palette,
} from "lucide-react";

interface TrainerCustomizerProps {
  trainer: TrainerCustomization;
  onChange: (updated: TrainerCustomization) => void;
  party?: PokemonInstance[];
  onUpdateParty?: (updated: PokemonInstance[]) => void;
  onClose: () => void;
}

const DIRECTIONS: SpriteDirection[] = ["down", "right", "up", "left"];

export default function TrainerCustomizer({
  trainer,
  onChange,
  party = [],
  onUpdateParty,
  onClose,
}: TrainerCustomizerProps) {
  const [tab, setTab] = useState<"trainer" | "pokemon">("trainer");
  const [wardrobeTab, setWardrobeTab] = useState<"protagonists" | "wardrobe" | "colors">("protagonists");
  const [presetFilter, setPresetFilter] = useState<"game" | "anime" | "manga">("game");
  const [dirIdx, setDirIdx] = useState(0);
  const [animateWalk, setAnimateWalk] = useState(true);

  const [selectedUid, setSelectedUid] = useState<string>(party[0]?.uid ?? "");
  const selectedMon = party.find((p) => p.uid === selectedUid) ?? party[0];

  const filteredPresets = useMemo(
    () => TRAINER_PROTAGONIST_PRESETS.filter((p) => p.origin === presetFilter),
    [presetFilter]
  );

  const activePreset = useMemo(
    () => TRAINER_PROTAGONIST_PRESETS.find((p) => p.id === trainer.presetId) ?? null,
    [trainer.presetId]
  );

  const applyPreset = (preset: TrainerProtagonistPreset) => {
    const trimmed = trainer.name.trim();
    const shouldAdoptPresetName =
      trimmed === "" || PRESET_DEFAULT_NAMES.has(trimmed.toLowerCase());
    onChange({
      ...preset.look,
      name: shouldAdoptPresetName ? preset.defaultName : trainer.name,
    });
  };

  const updateField = <K extends keyof TrainerCustomization>(
    key: K,
    value: TrainerCustomization[K]
  ) => {
    onChange({
      ...trainer,
      [key]: value,
      presetId: key === "name" ? trainer.presetId : "custom",
      canonOrigin: key === "name" ? trainer.canonOrigin : "custom",
    });
  };

  const updateMonCosmetics = (patch: Partial<PokemonCosmetics>) => {
    if (!selectedMon || !onUpdateParty) return;
    const current: PokemonCosmetics = selectedMon.cosmetics ?? {
      ballSeal: "none",
      ribbon: "none",
      accessory: "none",
      teraAura: false,
    };
    onUpdateParty(
      party.map((p) =>
        p.uid === selectedMon.uid ? { ...p, cosmetics: { ...current, ...patch } } : p
      )
    );
  };

  const handleClose = () => {
    if (!trainer.name.trim()) {
      onChange({ ...trainer, name: activePreset?.defaultName || "Red" });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="pixel-frame rounded-xl max-w-3xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-amber-300">Boutique &amp; Dressing Room</h2>
            <div className="flex bg-slate-900 rounded p-0.5 border border-slate-700 text-xs ml-1">
              <button
                type="button"
                onClick={() => setTab("trainer")}
                className={`px-2.5 py-1 rounded flex items-center gap-1 ${
                  tab === "trainer" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-300"
                }`}
              >
                <User className="w-3 h-3" /> Trainer
              </button>
              <button
                type="button"
                onClick={() => setTab("pokemon")}
                className={`px-2.5 py-1 rounded flex items-center gap-1 ${
                  tab === "pokemon" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-300"
                }`}
              >
                <Sparkles className="w-3 h-3" /> Pokémon
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="pixel-btn bg-slate-800 p-1.5 rounded text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === "trainer" ? (
          <div className="grid md:grid-cols-12 gap-4 items-start">
            {/* Live Layered Pixel Preview */}
            <div className="md:col-span-4 bg-slate-900 border border-slate-700 rounded-lg p-4 flex flex-col items-center justify-between gap-2">
              <TrainerSpritePreview
                trainer={trainer}
                direction={DIRECTIONS[dirIdx]}
                animateWalk={animateWalk}
                scale={3}
              />
              <div className="text-center">
                <div className="text-sm font-bold text-white">{trainer.name || "Red"}</div>
                <div className="text-[10px] text-amber-300">
                  {activePreset ? `${activePreset.label} • ${activePreset.series}` : "Custom Wardrobe"}
                </div>
              </div>
              <div className="w-full flex items-center justify-between gap-1 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  title="Turn left"
                  onClick={() => setDirIdx((i) => (i + 3) % 4)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAnimateWalk((v) => !v)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                    animateWalk ? "bg-emerald-600/80 text-white" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {animateWalk ? "Walking" : "Idle"}
                </button>
                <button
                  type="button"
                  title="Turn right"
                  onClick={() => setDirIdx((i) => (i + 1) % 4)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="md:col-span-8 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                <div className="flex-1">
                  <label htmlFor="boutique-trainer-name" className="text-slate-300 block mb-1">
                    Trainer Name
                  </label>
                  <input
                    id="boutique-trainer-name"
                    type="text"
                    value={trainer.name}
                    maxLength={16}
                    placeholder="Enter trainer name..."
                    autoComplete="off"
                    onChange={(e) => updateField("name", e.target.value)}
                    className="w-full select-text bg-slate-900 border border-slate-600 focus:border-amber-400 focus:outline-none rounded px-2.5 py-1.5 text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange(randomizeTrainerLook(trainer.name))}
                  className="pixel-btn bg-slate-800 hover:bg-slate-700 text-sky-300 px-3 py-1.5 rounded text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Dices className="w-3.5 h-3.5" /> Randomize
                </button>
              </div>

              {/* Sub-tabs */}
              <div className="flex gap-1 bg-slate-950 p-1 rounded border border-slate-800">
                <button
                  type="button"
                  onClick={() => setWardrobeTab("protagonists")}
                  className={`flex-1 py-1.5 rounded font-bold flex items-center justify-center gap-1 ${
                    wardrobeTab === "protagonists"
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> Protagonists
                </button>
                <button
                  type="button"
                  onClick={() => setWardrobeTab("wardrobe")}
                  className={`flex-1 py-1.5 rounded font-bold flex items-center justify-center gap-1 ${
                    wardrobeTab === "wardrobe"
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Shirt className="w-3.5 h-3.5" /> Wardrobe
                </button>
                <button
                  type="button"
                  onClick={() => setWardrobeTab("colors")}
                  className={`flex-1 py-1.5 rounded font-bold flex items-center justify-center gap-1 ${
                    wardrobeTab === "colors"
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" /> Colors
                </button>
              </div>

              {wardrobeTab === "protagonists" && (
                <div className="space-y-2">
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: "game", label: "Mainline Games (10)" },
                        { id: "anime", label: "Anime (6)" },
                        { id: "manga", label: "Manga (6)" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPresetFilter(f.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                          presetFilter === f.id
                            ? "bg-sky-500 text-slate-950"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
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
                          title={`${preset.label} (${preset.series})`}
                          className={`p-1.5 rounded-lg border flex flex-col items-center gap-0.5 ${
                            isSelected
                              ? "bg-amber-500/20 border-amber-400 ring-1 ring-amber-400"
                              : "bg-slate-900 border-slate-700 hover:border-slate-500"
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

              {wardrobeTab === "wardrobe" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <span className="text-slate-300 block mb-1">Outfit Style</span>
                    <select
                      value={trainer.outfitStyle ?? "kanto_vest"}
                      onChange={(e) =>
                        updateField(
                          "outfitStyle",
                          e.target.value as TrainerCustomization["outfitStyle"]
                        )
                      }
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {OUTFIT_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Hat / Headgear</span>
                    <select
                      value={trainer.hat}
                      onChange={(e) =>
                        updateField("hat", e.target.value as TrainerCustomization["hat"])
                      }
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {HAT_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Hairstyle</span>
                    <select
                      value={trainer.hairStyle}
                      onChange={(e) =>
                        updateField(
                          "hairStyle",
                          e.target.value as TrainerCustomization["hairStyle"]
                        )
                      }
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {HAIR_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Bag / Pack</span>
                    <select
                      value={trainer.bag}
                      onChange={(e) =>
                        updateField("bag", e.target.value as TrainerCustomization["bag"])
                      }
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {BAG_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Accessory</span>
                    <select
                      value={trainer.accessory ?? "none"}
                      onChange={(e) =>
                        updateField(
                          "accessory",
                          e.target.value as TrainerCustomization["accessory"]
                        )
                      }
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {ACCESSORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(trainer.cheekMarks)}
                        onChange={(e) => updateField("cheekMarks", e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span>Z-Cheek Marks</span>
                    </label>
                  </div>
                </div>
              )}

              {wardrobeTab === "colors" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-slate-300 block mb-1">Skin</span>
                    <div className="flex flex-wrap gap-1.5">
                      {SKIN_PALETTE.map((s) => (
                        <button
                          key={s.hex}
                          type="button"
                          title={s.name}
                          onClick={() => updateField("skin", s.hex)}
                          className={`w-5 h-5 rounded border ${
                            trainer.skin === s.hex ? "border-white scale-110" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: s.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Hair</span>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("hairColor", c)}
                          className={`w-5 h-5 rounded border ${
                            trainer.hairColor === c ? "border-white scale-110" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Outfit</span>
                    <div className="flex flex-wrap gap-1.5">
                      {OUTFIT_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("outfit", c)}
                          className={`w-5 h-5 rounded border ${
                            trainer.outfit === c ? "border-white scale-110" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Accent Trim</span>
                    <div className="flex flex-wrap gap-1.5">
                      {ACCENT_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("accentColor", c)}
                          className={`w-5 h-5 rounded border ${
                            (trainer.accentColor ?? "#f8fafc") === c
                              ? "border-white scale-110"
                              : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Hat Color</span>
                    <div className="flex flex-wrap gap-1.5">
                      {OUTFIT_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("hatColor", c)}
                          className={`w-5 h-5 rounded border ${
                            (trainer.hatColor ?? "#dc2626") === c
                              ? "border-white scale-110"
                              : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Pants / Skirt</span>
                    <div className="flex flex-wrap gap-1.5">
                      {PANTS_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("pantsColor", c)}
                          className={`w-5 h-5 rounded border ${
                            (trainer.pantsColor ?? "#1e3a8a") === c
                              ? "border-white scale-110"
                              : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Shoes</span>
                    <div className="flex flex-wrap gap-1.5">
                      {SHOE_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("shoes", c)}
                          className={`w-5 h-5 rounded border ${
                            trainer.shoes === c ? "border-white scale-110" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-300 block mb-1">Eyes</span>
                    <div className="flex flex-wrap gap-1.5">
                      {EYE_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateField("eyeColor", c)}
                          className={`w-5 h-5 rounded border ${
                            (trainer.eyeColor ?? "#1e293b") === c
                              ? "border-white scale-110"
                              : "border-slate-700"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {party.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                Catch or choose a Pokémon to customize!
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4 items-center">
                <div className="bg-slate-900 border border-slate-700 rounded-lg p-5 flex flex-col items-center justify-center relative">
                  {selectedMon?.cosmetics?.teraAura && (
                    <div className="absolute inset-2 rounded-lg border-2 border-cyan-400/70 animate-pulse pointer-events-none" />
                  )}
                  <div className="relative flex flex-col items-center">
                    {selectedMon?.cosmetics?.accessory === "crown" && (
                      <span className="text-amber-300 text-sm -mb-1">👑</span>
                    )}
                    {selectedMon?.cosmetics?.accessory === "sunglasses" && (
                      <span className="text-xs -mb-1">🕶️</span>
                    )}
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${selectedMon?.dexId}.png`}
                      alt={selectedMon?.speciesName}
                      className="w-20 h-20 object-contain [image-rendering:pixelated]"
                    />
                    {selectedMon?.cosmetics?.accessory === "scarf" && (
                      <span className="text-[10px] bg-rose-600 text-white px-1.5 rounded -mt-2">
                        Scarf
                      </span>
                    )}
                    {selectedMon?.cosmetics?.accessory === "bowtie" && (
                      <span className="text-[10px] bg-indigo-600 text-white px-1.5 rounded -mt-2">
                        Bowtie
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-white mt-2">{selectedMon?.nickname}</span>
                  <span className="text-[10px] text-amber-300 capitalize">
                    Seal: {selectedMon?.cosmetics?.ballSeal ?? "none"} • Ribbon:{" "}
                    {selectedMon?.cosmetics?.ribbon ?? "none"}
                  </span>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <div>
                    <label className="text-slate-300 block mb-1">Select Party Pokémon</label>
                    <select
                      value={selectedMon?.uid ?? ""}
                      onChange={(e) => setSelectedUid(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                    >
                      {party.map((p) => (
                        <option key={p.uid} value={p.uid}>
                          {p.nickname} (Lv.{p.level} {p.speciesName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-300 block mb-1">Accessory / Hat</label>
                      <select
                        value={selectedMon?.cosmetics?.accessory ?? "none"}
                        onChange={(e) =>
                          updateMonCosmetics({
                            accessory: e.target.value as PokemonCosmetics["accessory"],
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                      >
                        <option value="none">None</option>
                        <option value="crown">Royal Crown</option>
                        <option value="sunglasses">Cool Shades</option>
                        <option value="scarf">Silk Scarf</option>
                        <option value="bowtie">Dapper Bowtie</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-300 block mb-1">Contest / Champion Ribbon</label>
                      <select
                        value={selectedMon?.cosmetics?.ribbon ?? "none"}
                        onChange={(e) =>
                          updateMonCosmetics({
                            ribbon: e.target.value as PokemonCosmetics["ribbon"],
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                      >
                        <option value="none">None</option>
                        <option value="champion">Champion Ribbon</option>
                        <option value="effort">Effort Ribbon</option>
                        <option value="footprint">Footprint Ribbon</option>
                        <option value="royal">Royal Ribbon</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-300 block mb-1">Poké Ball Seal</label>
                      <select
                        value={selectedMon?.cosmetics?.ballSeal ?? "none"}
                        onChange={(e) =>
                          updateMonCosmetics({
                            ballSeal: e.target.value as PokemonCosmetics["ballSeal"],
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white"
                      >
                        <option value="none">None</option>
                        <option value="sparkle">Sparkle Seal</option>
                        <option value="flame">Flame Seal</option>
                        <option value="sakura">Sakura Seal</option>
                        <option value="thunder">Thunder Seal</option>
                        <option value="heart">Heart Seal</option>
                      </select>
                    </div>

                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedMon?.cosmetics?.teraAura)}
                          onChange={(e) => updateMonCosmetics({ teraAura: e.target.checked })}
                          className="accent-cyan-400"
                        />
                        <span>Tera / Mega Aura</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
