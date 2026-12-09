"use client";

import React, { useState } from "react";
import { BattleGimmick, QoLSettings } from "@/types/pokemon";
import {
  Backpack,
  BookOpen,
  Compass,
  Footprints,
  Radio,
  Save,
  Settings,
  Shirt,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

export type PauseAction = "party" | "bag" | "pokedex" | "map" | "wardrobe" | "ycomm";

interface PauseMenuModalProps {
  partyCount: number;
  badgesCount: number;
  money: number;
  qol: QoLSettings;
  muted: boolean;
  onUpdateQoL: (qol: QoLSettings) => void;
  onToggleMute: () => void;
  onSelect: (action: PauseAction) => void;
  onSave: () => void;
  onClose: () => void;
}

export function PauseMenuModal({
  partyCount,
  badgesCount,
  money,
  qol,
  muted,
  onUpdateQoL,
  onToggleMute,
  onSelect,
  onSave,
  onClose,
}: PauseMenuModalProps) {
  const [showOptions, setShowOptions] = useState(false);
  const followingOn = qol.followingEnabled !== false;

  return (
    <div
      className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] flex justify-end p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="pixel-frame rounded-2xl w-full max-w-xs h-fit max-h-[90vh] overflow-y-auto p-4 space-y-3 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-700 pb-2">
          <div>
            <div className="text-sm font-bold text-amber-300 tracking-wide">TRAINER MENU</div>
            <div className="text-[10px] text-slate-400">
              ₽{money.toLocaleString()} • Badges: {badgesCount}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!showOptions ? (
          <div className="space-y-1.5">
            {/* Following Pokémon Quick Toggle */}
            <div className="flex items-center justify-between rounded-lg bg-emerald-950/50 border border-emerald-500/30 px-3 py-2 text-xs">
              <span className="flex items-center gap-2 font-bold text-emerald-300">
                <Footprints className="w-4 h-4" /> Following Pokémon
              </span>
              <button
                onClick={() => onUpdateQoL({ ...qol, followingEnabled: !followingOn })}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  followingOn ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-300"
                }`}
              >
                {followingOn ? "ON" : "OFF"}
              </button>
            </div>

            <button
              onClick={() => onSelect("party")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between"
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-emerald-400" /> Party &amp; PC Box
              </span>
              <span className="text-[10px] text-slate-400">{partyCount}/6</span>
            </button>

            <button
              onClick={() => onSelect("bag")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Backpack className="w-4 h-4 text-amber-400" /> Bag
            </button>

            <button
              onClick={() => onSelect("pokedex")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between"
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-rose-400" /> Pokédex
              </span>
              <span className="text-[10px] text-slate-400">1–1025</span>
            </button>

            <button
              onClick={() => onSelect("map")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Compass className="w-4 h-4 text-sky-400" /> Town Map (Fly)
            </button>

            <button
              onClick={() => onSelect("wardrobe")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Shirt className="w-4 h-4 text-pink-400" /> Trainer &amp; Mon Wardrobe
            </button>

            <button
              onClick={() => onSelect("ycomm")}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Radio className="w-4 h-4 text-cyan-400" /> Pokégear (Y-Comm)
            </button>

            <button
              onClick={() => setShowOptions(true)}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Settings className="w-4 h-4 text-slate-300" /> Options
            </button>

            <button
              onClick={onSave}
              className="w-full pixel-btn bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5"
            >
              <Save className="w-4 h-4" /> Save Adventure
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-300">Game Options</span>
              <button
                onClick={() => setShowOptions(false)}
                className="text-[11px] text-slate-400 hover:text-white underline"
              >
                ← Back
              </button>
            </div>

            <label className="flex items-center justify-between bg-slate-900/70 px-3 py-2 rounded-lg">
              <span>Following Pokémon</span>
              <input
                type="checkbox"
                checked={followingOn}
                onChange={(e) => onUpdateQoL({ ...qol, followingEnabled: e.target.checked })}
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/70 px-3 py-2 rounded-lg">
              <span>Exp Share</span>
              <input
                type="checkbox"
                checked={qol.expShare}
                onChange={(e) => onUpdateQoL({ ...qol, expShare: e.target.checked })}
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/70 px-3 py-2 rounded-lg">
              <span>Shiny Charm</span>
              <input
                type="checkbox"
                checked={qol.shinyCharm}
                onChange={(e) => onUpdateQoL({ ...qol, shinyCharm: e.target.checked })}
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/70 px-3 py-2 rounded-lg">
              <span>IV / EV Viewer</span>
              <input
                type="checkbox"
                checked={qol.ivEvViewer}
                onChange={(e) => onUpdateQoL({ ...qol, ivEvViewer: e.target.checked })}
              />
            </label>

            <div className="flex items-center justify-between bg-slate-900/70 px-3 py-2 rounded-lg">
              <span>Battle Gimmick</span>
              <select
                value={qol.battleGimmick}
                onChange={(e) => onUpdateQoL({ ...qol, battleGimmick: e.target.value as BattleGimmick })}
                className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-[11px]"
              >
                <option value="tera">Terastallize</option>
                <option value="dynamax">Dynamax / Max Moves</option>
                <option value="mega">Mega Evolution</option>
                <option value="zmove">Z-Move</option>
                <option value="none">None</option>
              </select>
            </div>

            <button
              onClick={onToggleMute}
              className="w-full pixel-btn bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg flex items-center justify-between"
            >
              <span>Chiptune Audio</span>
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
