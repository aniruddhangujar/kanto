"use client";

import React, { useState } from "react";
import { PokemonCosmetics, PokemonInstance, TrainerCustomization } from "@/types/pokemon";
import { X, Sparkles, User } from "lucide-react";

interface TrainerCustomizerProps {
  trainer: TrainerCustomization;
  onChange: (updated: TrainerCustomization) => void;
  party?: PokemonInstance[];
  onUpdateParty?: (updated: PokemonInstance[]) => void;
  onClose: () => void;
}

const SKIN_TONES = ["#fde68a", "#f5cba7", "#d4a373", "#8d5524", "#4a2c11"];
const HAIR_COLORS = ["#1e293b", "#b45309", "#dc2626", "#2563eb", "#9333ea", "#f8fafc"];
const OUTFIT_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#7c3aed", "#0f172a", "#d97706"];
const SHOE_COLORS = ["#ef4444", "#0f172a", "#f8fafc", "#eab308"];

export default function TrainerCustomizer({
  trainer,
  onChange,
  party = [],
  onUpdateParty,
  onClose,
}: TrainerCustomizerProps) {
  const [tab, setTab] = useState<"trainer" | "pokemon">("trainer");
  const [selectedUid, setSelectedUid] = useState<string>(party[0]?.uid ?? "");
  const selectedMon = party.find((p) => p.uid === selectedUid) ?? party[0];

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

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="pixel-frame rounded-xl max-w-xl w-full p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-amber-300">Boutique &amp; Dressing Room</h2>
            <div className="flex bg-slate-900 rounded p-0.5 border border-slate-700 text-xs ml-2">
              <button
                onClick={() => setTab("trainer")}
                className={`px-2.5 py-1 rounded flex items-center gap-1 ${
                  tab === "trainer" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-300"
                }`}
              >
                <User className="w-3 h-3" /> Trainer
              </button>
              <button
                onClick={() => setTab("pokemon")}
                className={`px-2.5 py-1 rounded flex items-center gap-1 ${
                  tab === "pokemon" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-300"
                }`}
              >
                <Sparkles className="w-3 h-3" /> Pokémon
              </button>
            </div>
          </div>
          <button onClick={onClose} className="pixel-btn bg-slate-800 p-1.5 rounded text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === "trainer" ? (

        <div className="grid md:grid-cols-3 gap-4 items-center">
          {/* Live Layered Pixel Preview */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 flex flex-col items-center justify-center">
            <div className="relative w-16 h-24 flex flex-col items-center justify-center">
              {trainer.hat !== "none" && (
                <div
                  className="w-10 h-3 rounded-t"
                  style={{ backgroundColor: trainer.hat === "crown" ? "#facc15" : "#dc2626" }}
                />
              )}
              <div className="w-10 h-3" style={{ backgroundColor: trainer.hairColor }} />
              <div className="w-9 h-8" style={{ backgroundColor: trainer.skin }} />
              <div className="w-11 h-9 rounded-sm" style={{ backgroundColor: trainer.outfit }} />
              <div className="w-9 h-3" style={{ backgroundColor: trainer.shoes }} />
            </div>
            <span className="text-xs font-bold text-white mt-2">{trainer.name}</span>
            <span className="text-[10px] text-slate-400 capitalize">{trainer.bag} • {trainer.hairStyle}</span>
          </div>

          <div className="md:col-span-2 space-y-3 text-xs">
            <div>
              <label className="text-slate-300 block mb-1">Trainer Name</label>
              <input
                type="text"
                value={trainer.name}
                maxLength={14}
                onChange={(e) => onChange({ ...trainer, name: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-white"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <div>
                <span className="text-slate-300 block mb-1">Skin</span>
                <div className="flex gap-1.5">
                  {SKIN_TONES.map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ ...trainer, skin: c })}
                      className={`w-5 h-5 rounded border ${trainer.skin === c ? "border-white scale-110" : "border-slate-700"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-slate-300 block mb-1">Hair</span>
                <div className="flex gap-1.5">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ ...trainer, hairColor: c })}
                      className={`w-5 h-5 rounded border ${trainer.hairColor === c ? "border-white scale-110" : "border-slate-700"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <div>
                <span className="text-slate-300 block mb-1">Outfit</span>
                <div className="flex gap-1.5">
                  {OUTFIT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ ...trainer, outfit: c })}
                      className={`w-5 h-5 rounded border ${trainer.outfit === c ? "border-white scale-110" : "border-slate-700"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-slate-300 block mb-1">Shoes</span>
                <div className="flex gap-1.5">
                  {SHOE_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ ...trainer, shoes: c })}
                      className={`w-5 h-5 rounded border ${trainer.shoes === c ? "border-white scale-110" : "border-slate-700"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-300 block mb-1">Hat</span>
                <select
                  value={trainer.hat}
                  onChange={(e) => onChange({ ...trainer, hat: e.target.value as TrainerCustomization["hat"] })}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-white"
                >
                  <option value="none">None</option>
                  <option value="red_cap">Red Cap</option>
                  <option value="beanie">Beanie</option>
                  <option value="sunhat">Sunhat</option>
                  <option value="crown">Champion Crown</option>
                </select>
              </div>
              <div>
                <span className="text-slate-300 block mb-1">Bag</span>
                <select
                  value={trainer.bag}
                  onChange={(e) => onChange({ ...trainer, bag: e.target.value as TrainerCustomization["bag"] })}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-white"
                >
                  <option value="backpack">Backpack</option>
                  <option value="satchel">Satchel</option>
                  <option value="duffel">Duffel Bag</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        ) : (
          <div className="space-y-4 text-xs">
            {party.length === 0 ? (
              <div className="text-center text-slate-400 py-8">Catch or choose a Pokémon to customize!</div>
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
                      <span className="text-[10px] bg-rose-600 text-white px-1.5 rounded -mt-2">Scarf</span>
                    )}
                    {selectedMon?.cosmetics?.accessory === "bowtie" && (
                      <span className="text-[10px] bg-indigo-600 text-white px-1.5 rounded -mt-2">Bowtie</span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-white mt-2">{selectedMon?.nickname}</span>
                  <span className="text-[10px] text-amber-300 capitalize">
                    Seal: {selectedMon?.cosmetics?.ballSeal ?? "none"} • Ribbon: {selectedMon?.cosmetics?.ribbon ?? "none"}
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
                          updateMonCosmetics({ accessory: e.target.value as PokemonCosmetics["accessory"] })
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
                          updateMonCosmetics({ ribbon: e.target.value as PokemonCosmetics["ribbon"] })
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
                          updateMonCosmetics({ ballSeal: e.target.value as PokemonCosmetics["ballSeal"] })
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
