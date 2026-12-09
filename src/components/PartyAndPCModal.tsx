"use client";

import React, { useState } from "react";
import { PokemonCosmetics, PokemonInstance } from "@/types/pokemon";
import { EVOLUTION_RULES, getPokemonSpriteUrl } from "@/data/pokemonCatalog";
import { evolvePokemon } from "@/engine/battleEngine";
import { chiptune } from "@/audio/chiptune";
import { Sparkles, X, Link2, ArrowUpCircle, ArrowLeftRight } from "lucide-react";

interface PartyAndPCModalProps {
  party: PokemonInstance[];
  pcBox: PokemonInstance[];
  linkingCords: number;
  ivEvViewer: boolean;
  onUpdateParty: (party: PokemonInstance[]) => void;
  onUpdatePcBox?: (pcBox: PokemonInstance[]) => void;
  onUseLinkingCord: () => void;
  onClose: () => void;
}

export default function PartyAndPCModal({
  party,
  pcBox,
  linkingCords,
  ivEvViewer,
  onUpdateParty,
  onUpdatePcBox,
  onUseLinkingCord,
  onClose,
}: PartyAndPCModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [message, setMessage] = useState("");
  const mon = party[selectedIdx];

  const handleSetLead = (idx: number) => {
    if (idx <= 0 || idx >= party.length) return;
    const updated = [...party];
    const [chosen] = updated.splice(idx, 1);
    updated.unshift(chosen);
    onUpdateParty(updated);
    setSelectedIdx(0);
    setMessage(`${chosen.nickname} is now your Lead & Following Pokémon!`);
  };

  const handleDepositToPC = (idx: number) => {
    if (!onUpdatePcBox || party.length <= 1) return;
    const updatedParty = [...party];
    const [removed] = updatedParty.splice(idx, 1);
    onUpdateParty(updatedParty);
    onUpdatePcBox([...pcBox, removed]);
    setSelectedIdx(0);
    setMessage(`Deposited ${removed.nickname} into PC Box.`);
  };

  const handleWithdrawFromPC = (pcIdx: number) => {
    if (!onUpdatePcBox || party.length >= 6) return;
    const updatedPc = [...pcBox];
    const [withdrawn] = updatedPc.splice(pcIdx, 1);
    onUpdateParty([...party, withdrawn]);
    onUpdatePcBox(updatedPc);
    setMessage(`Withdrew ${withdrawn.nickname} into your Party!`);
  };

  const handleEvolveWithCord = () => {
    if (!mon || linkingCords <= 0) return;
    const res = evolvePokemon(mon, true);
    setMessage(res.message);
    if (res.evolved) {
      chiptune.playEvolve();
      onUseLinkingCord();
      const updated = [...party];
      updated[selectedIdx] = res.updated;
      onUpdateParty(updated);
    }
  };

  const updateCosmetic = <K extends keyof PokemonCosmetics>(key: K, val: PokemonCosmetics[K]) => {
    if (!mon) return;
    const updated = [...party];
    updated[selectedIdx] = {
      ...mon,
      cosmetics: { ...mon.cosmetics, [key]: val },
    };
    onUpdateParty(updated);
  };

  const updateNickname = (nickname: string) => {
    if (!mon) return;
    const updated = [...party];
    updated[selectedIdx] = { ...mon, nickname };
    onUpdateParty(updated);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="pixel-frame rounded-xl max-w-4xl w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <h2 className="text-lg font-bold text-amber-300">Party, Portable PC & Pokémon Cosmetics</h2>
          <button onClick={onClose} className="pixel-btn bg-slate-800 p-1.5 rounded text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        {message && (
          <div className="bg-emerald-950/80 border border-emerald-500 text-emerald-200 px-3 py-2 rounded text-xs">
            {message}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          {/* Party List */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-300">Active Party ({party.length}/6)</div>
            {party.map((p, idx) => (
              <button
                key={p.uid}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full pixel-btn p-2 rounded flex items-center gap-2 text-left ${
                  idx === selectedIdx ? "bg-indigo-700 text-white" : "bg-slate-800 text-slate-200"
                }`}
              >
                <img src={getPokemonSpriteUrl(p.dexId, p.shiny)} alt={p.speciesName} className="w-10 h-10 pixelated" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate">
                    {p.nickname} {p.shiny && "✨"}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    Lv.{p.level} • HP {p.currentHp}/{p.maxHp}
                  </div>
                </div>
              </button>
            ))}
            <div className="text-[11px] text-slate-400 pt-2">Portable PC Box: {pcBox.length} stored</div>
            {onUpdatePcBox && pcBox.length > 0 && (
              <div className="max-h-36 overflow-y-auto space-y-1 border border-slate-800 rounded p-1.5 bg-slate-950/60">
                {pcBox.map((boxMon, bIdx) => (
                  <div key={boxMon.uid} className="flex items-center justify-between text-[11px] px-1.5 py-1 rounded bg-slate-900/80">
                    <span className="truncate text-slate-200">
                      {boxMon.nickname} (Lv.{boxMon.level})
                    </span>
                    <button
                      onClick={() => handleWithdrawFromPC(bIdx)}
                      disabled={party.length >= 6}
                      className="text-emerald-400 hover:text-emerald-300 font-bold disabled:opacity-40 ml-2 shrink-0"
                    >
                      + Party
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected Pokémon Details & Cosmetics */}
          {mon && (
            <div className="md:col-span-2 bg-slate-900/80 border border-slate-700 rounded-lg p-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={getPokemonSpriteUrl(mon.dexId, mon.shiny)}
                    alt={mon.speciesName}
                    className={`w-20 h-20 pixelated ${
                      mon.cosmetics.teraAura ? "drop-shadow-[0_0_10px_rgba(56,189,248,0.9)]" : ""
                    }`}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <input
                    type="text"
                    value={mon.nickname}
                    maxLength={14}
                    onChange={(e) => updateNickname(e.target.value)}
                    className="bg-slate-950 border border-slate-600 rounded px-2 py-1 text-sm font-bold text-white w-48"
                  />
                  <div className="text-xs text-slate-300">
                    {mon.speciesName} • {mon.types.join("/")} • Tera: {mon.teraType} • {mon.nature}
                  </div>
                  <div className="text-xs text-amber-300">Ability: {mon.ability}</div>
                </div>

                {selectedIdx > 0 && (
                  <button
                    onClick={() => handleSetLead(selectedIdx)}
                    className="pixel-btn bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2.5 py-2 rounded text-xs flex items-center gap-1"
                    title="Make Lead & Following Pokémon"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    Set Lead
                  </button>
                )}

                {onUpdatePcBox && party.length > 1 && (
                  <button
                    onClick={() => handleDepositToPC(selectedIdx)}
                    className="pixel-btn bg-slate-700 hover:bg-slate-600 text-slate-100 px-2.5 py-2 rounded text-xs flex items-center gap-1"
                    title="Move to PC Box"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    To PC
                  </button>
                )}

                {EVOLUTION_RULES[mon.dexId]?.method === "linking_cord" && (
                  <button
                    onClick={handleEvolveWithCord}
                    disabled={linkingCords <= 0}
                    className="pixel-btn bg-amber-500 text-slate-950 font-bold px-3 py-2 rounded text-xs flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Use Linking Cord ({linkingCords})
                  </button>
                )}
              </div>

              {ivEvViewer && (
                <div className="bg-slate-950 border border-slate-800 rounded p-2.5 text-[11px]">
                  <div className="text-emerald-300 font-bold mb-1">IV / EV Viewer</div>
                  <div className="grid grid-cols-6 gap-2 text-center">
                    {(["hp", "atk", "def", "spa", "spd", "spe"] as const).map((stat) => (
                      <div key={stat} className="bg-slate-900 p-1 rounded">
                        <div className="uppercase text-slate-400">{stat}</div>
                        <div className="text-white font-bold">IV {mon.ivs[stat]}</div>
                        <div className="text-cyan-300">EV {mon.evs[stat]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cosmetics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Poké Ball Seal</label>
                  <select
                    value={mon.cosmetics.ballSeal}
                    onChange={(e) => updateCosmetic("ballSeal", e.target.value as PokemonCosmetics["ballSeal"])}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    <option value="none">None</option>
                    <option value="sparkle">Sparkle</option>
                    <option value="flame">Flame</option>
                    <option value="sakura">Sakura</option>
                    <option value="thunder">Thunder</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Ribbon</label>
                  <select
                    value={mon.cosmetics.ribbon}
                    onChange={(e) => updateCosmetic("ribbon", e.target.value as PokemonCosmetics["ribbon"])}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    <option value="none">None</option>
                    <option value="champion">Champion</option>
                    <option value="effort">Effort</option>
                    <option value="royal">Royal</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Accessory</label>
                  <select
                    value={mon.cosmetics.accessory}
                    onChange={(e) => updateCosmetic("accessory", e.target.value as PokemonCosmetics["accessory"])}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    <option value="none">None</option>
                    <option value="crown">Crown</option>
                    <option value="sunglasses">Sunglasses</option>
                    <option value="scarf">Scarf</option>
                    <option value="bowtie">Bowtie</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => updateCosmetic("teraAura", !mon.cosmetics.teraAura)}
                    className={`w-full pixel-btn py-1.5 rounded text-xs flex items-center justify-center gap-1 ${
                      mon.cosmetics.teraAura ? "bg-cyan-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Tera Aura
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
