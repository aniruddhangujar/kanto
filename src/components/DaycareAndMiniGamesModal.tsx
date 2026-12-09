"use client";

import React, { useState } from "react";
import { PokemonInstance } from "@/types/pokemon";
import { createPokemonInstance, getPokemonSpriteUrl, getSpeciesCatchRate } from "@/data/pokemonCatalog";
import { Egg, Gamepad2, Trees, Trophy, X, Sparkles, Disc, Grid3X3 } from "lucide-react";
import PixelSlotsGame from "@/components/arcade/PixelSlotsGame";
import PinballGame from "@/components/arcade/PinballGame";
import VoltorbFlipGame from "@/components/arcade/VoltorbFlipGame";

interface DaycareAndMiniGamesModalProps {
  party: PokemonInstance[];
  money: number;
  onUpdateMoney: (money: number) => void;
  onAddPokemon: (mon: PokemonInstance) => void;
  onUpdateParty: (party: PokemonInstance[]) => void;
  onClose: () => void;
}

const SAFARI_POOL = [115, 123, 127, 147, 214, 443, 131]; // Kangaskhan, Scyther, Pinsir, Dratini, Heracross, Gible, Lapras
const PINBALL_REWARD_POOL = [25, 133, 137, 147, 175]; // Pikachu, Eevee, Porygon, Dratini, Togepi

export function DaycareAndMiniGamesModal({
  party,
  money,
  onUpdateMoney,
  onAddPokemon,
  onUpdateParty,
  onClose,
}: DaycareAndMiniGamesModalProps) {
  const [tab, setTab] = useState<"daycare" | "slots" | "pinball" | "voltorb" | "safari" | "contest">("daycare");
  const [eggDexId, setEggDexId] = useState<number | null>(null);
  const [eggSteps, setEggSteps] = useState<number>(0);
  const [log, setLog] = useState<string>("Welcome to the Daycare & Pixel Arcade Plaza!");

  // Safari state
  const [safariTarget, setSafariTarget] = useState<PokemonInstance | null>(null);
  const [safariCatchMod, setSafariCatchMod] = useState(1.0);
  const [safariFleeMod, setSafariFleeMod] = useState(0.25);

  // Contest state
  const [contestScore, setContestScore] = useState<number | null>(null);

  const handleBreed = () => {
    if (party.length < 2) {
      setLog("You need at least 2 Pokémon in your party to leave at the Daycare!");
      return;
    }
    const parent = party[0];
    setEggDexId(parent.dexId);
    setEggSteps(3);
    setLog(`The Daycare couple found an Egg! Walk/tap 'Warm Egg' 3 times to hatch ${parent.speciesName}!`);
  };

  const handleWarmEgg = () => {
    if (eggDexId === null) return;
    if (eggSteps > 1) {
      setEggSteps((s) => s - 1);
      setLog(`The Egg is moving! (${eggSteps - 1} steps remaining)`);
    } else {
      const hatched = createPokemonInstance(eggDexId, 1);
      onAddPokemon(hatched);
      setEggDexId(null);
      setEggSteps(0);
      setLog(`✨ Oh? The Egg hatched into a Lv. 1 ${hatched.speciesName}! Sent to Party/PC.`);
    }
  };

  const handleBoostFriendship = () => {
    if (party.length === 0) return;
    const updated = party.map((m, idx) =>
      idx === 0 ? { ...m, friendship: Math.min(255, m.friendship + 30) } : m
    );
    onUpdateParty(updated);
    setLog(`${party[0].nickname} enjoyed a relaxing Daycare massage! Friendship is now ${updated[0].friendship}/255.`);
  };

  const handleSafariEncounter = () => {
    const dexId = SAFARI_POOL[Math.floor(Math.random() * SAFARI_POOL.length)];
    const mon = createPokemonInstance(dexId, 18 + Math.floor(Math.random() * 10));
    setSafariTarget(mon);
    setSafariCatchMod(1.0);
    setSafariFleeMod(0.22);
    setLog(`A wild ${mon.speciesName} (Lv.${mon.level}, Catch Rate: ${getSpeciesCatchRate(mon.dexId)}) appeared!`);
  };

  const getSafariCatchPct = () => {
    if (!safariTarget) return 0;
    const base = getSpeciesCatchRate(safariTarget.dexId) / 255;
    return Math.min(0.95, Math.max(0.12, base * 1.45 * safariCatchMod));
  };

  const handleThrowSafariBall = () => {
    if (!safariTarget) return;
    if (Math.random() < getSafariCatchPct()) {
      onAddPokemon(safariTarget);
      setLog(`🎉 Gotcha! ${safariTarget.speciesName} was caught and added to your Party/PC!`);
      setSafariTarget(null);
    } else if (Math.random() < safariFleeMod) {
      setLog(`💨 ${safariTarget.speciesName} dashed into the tall grass!`);
      setSafariTarget(null);
    } else {
      setLog(`Oh no! ${safariTarget.speciesName} broke free! Try Mud to raise catch rate or throw again!`);
    }
  };

  const handleSafariBait = () => {
    if (!safariTarget) return;
    setSafariFleeMod((f) => Math.max(0.05, f * 0.55));
    setSafariCatchMod((c) => Math.max(0.7, c * 0.9));
    setLog(`You tossed Bait! ${safariTarget.speciesName} looks calmer and less likely to flee.`);
  };

  const handleSafariMud = () => {
    if (!safariTarget) return;
    setSafariCatchMod((c) => Math.min(2.4, c * 1.35));
    setSafariFleeMod((f) => Math.min(0.65, f + 0.12));
    setLog(`You tossed Mud! ${safariTarget.speciesName} is easier to catch, but might bolt soon!`);
  };

  const handleEnterContest = (category: "Cool" | "Cute" | "Beautiful") => {
    if (party.length === 0) return;
    const lead = party[0];
    const stars = Math.min(5, Math.max(3, Math.floor(lead.friendship / 55) + 2));
    setContestScore(stars);
    const updated = party.map((m, idx) =>
      idx === 0 ? { ...m, cosmetics: { ...m.cosmetics, ribbon: "royal" as const } } : m
    );
    onUpdateParty(updated);
    onUpdateMoney(money + stars * 100);
    setLog(
      `🏆 ${lead.nickname} scored ${"★".repeat(stars)} in the ${category} Contest! Earned the Royal Ribbon & ₽${stars * 100}!`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-pink-400/30 bg-slate-900/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-5 py-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setTab("daycare")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "daycare" ? "bg-pink-500 text-white" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Egg className="h-3.5 w-3.5" /> Daycare
            </button>
            <button
              onClick={() => setTab("slots")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "slots" ? "bg-amber-500 text-slate-950" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" /> Pixel Slots
            </button>
            <button
              onClick={() => setTab("pinball")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "pinball" ? "bg-rose-500 text-white" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Disc className="h-3.5 w-3.5" /> Pinball
            </button>
            <button
              onClick={() => setTab("voltorb")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "voltorb" ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" /> Voltorb Flip
            </button>
            <button
              onClick={() => setTab("safari")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "safari" ? "bg-lime-500 text-slate-950" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Trees className="h-3.5 w-3.5" /> Safari Zone
            </button>
            <button
              onClick={() => setTab("contest")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tab === "contest" ? "bg-violet-500 text-white" : "bg-slate-700 text-slate-300"
              }`}
            >
              <Trophy className="h-3.5 w-3.5" /> Contest
            </button>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-2 text-xs text-pink-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-pink-400 shrink-0" />
            <span>{log}</span>
          </div>

          {tab === "daycare" && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex items-center gap-3">
                  {party[0] && (
                    <img
                      src={getPokemonSpriteUrl(party[0].dexId, party[0].shiny)}
                      alt={party[0].speciesName}
                      className="w-14 h-14 pixelated bg-slate-900 rounded-lg border border-slate-700 p-1"
                    />
                  )}
                  <div>
                    <div className="text-sm font-bold text-white">Pokémon Breeding &amp; Friendship</div>
                    <div className="text-xs text-slate-400">
                      Lead: {party[0]?.nickname ?? "None"} (Friendship: {party[0]?.friendship ?? 0}/255)
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleBoostFriendship}
                    className="rounded-lg bg-pink-500/20 border border-pink-400/40 px-3 py-1.5 text-xs font-bold text-pink-200 hover:bg-pink-500/30"
                  >
                    +30 Friendship
                  </button>
                  {eggDexId === null ? (
                    <button
                      onClick={handleBreed}
                      className="rounded-lg bg-pink-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-pink-400"
                    >
                      Produce Egg
                    </button>
                  ) : (
                    <button
                      onClick={handleWarmEgg}
                      className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      Warm Egg ({eggSteps} left)
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "slots" && (
            <PixelSlotsGame money={money} onUpdateMoney={onUpdateMoney} onLog={setLog} />
          )}

          {tab === "pinball" && (
            <PinballGame
              onEarnMoney={(amt) => onUpdateMoney(money + amt)}
              onUnlockBonusCatch={() => {
                const bonusDex = PINBALL_REWARD_POOL[Math.floor(Math.random() * PINBALL_REWARD_POOL.length)];
                const mon = createPokemonInstance(bonusDex, 15, { shinyCharm: true });
                onAddPokemon(mon);
                setLog(`🎉 Pinball Catch Bonus! Caught Lv.15 ${mon.speciesName} & won ₽500!`);
              }}
              onLog={setLog}
            />
          )}

          {tab === "voltorb" && (
            <VoltorbFlipGame
              onEarnMoney={(amt) => onUpdateMoney(money + amt)}
              onLog={setLog}
            />
          )}

          {tab === "safari" && (
            <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/60 to-slate-900 p-5 text-center space-y-3">
              {safariTarget ? (
                <>
                  <div className="flex flex-col items-center">
                    <img
                      src={getPokemonSpriteUrl(safariTarget.dexId, safariTarget.shiny)}
                      alt={safariTarget.speciesName}
                      className="w-24 h-24 pixelated drop-shadow-[0_6px_8px_rgba(0,0,0,0.7)]"
                    />
                    <div className="text-base font-bold text-emerald-300">
                      Wild {safariTarget.speciesName} {safariTarget.shiny ? "★" : ""} (Lv.{safariTarget.level})
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Catch Odds: {Math.round(getSafariCatchPct() * 100)}% • Flee Risk: {Math.round(safariFleeMod * 100)}%
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      onClick={handleThrowSafariBall}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Safari Ball
                    </button>
                    <button
                      onClick={handleSafariBait}
                      className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      Throw Bait
                    </button>
                    <button
                      onClick={handleSafariMud}
                      className="rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
                    >
                      Throw Mud
                    </button>
                    <button
                      onClick={() => setSafariTarget(null)}
                      className="rounded-lg bg-slate-700 px-4 py-2 text-xs font-bold text-white hover:bg-slate-600"
                    >
                      Run
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={handleSafariEncounter}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Explore Safari Tall Grass
                </button>
              )}
            </div>
          )}

          {tab === "contest" && (
            <div className="rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-950/50 to-slate-900 p-5 text-center space-y-3">
              {party[0] && (
                <div className="flex flex-col items-center">
                  <img
                    src={getPokemonSpriteUrl(party[0].dexId, party[0].shiny)}
                    alt={party[0].speciesName}
                    className="w-24 h-24 pixelated"
                  />
                  {contestScore !== null && (
                    <div className="text-sm font-bold text-amber-300">
                      Judge Score: {"★".repeat(contestScore)}
                    </div>
                  )}
                </div>
              )}
              <div className="text-sm text-slate-300">
                Enter <span className="font-bold text-white">{party[0]?.nickname ?? "your lead Pokémon"}</span> in the
                Pokéathlon &amp; Contest Showcase!
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => handleEnterContest("Cool")}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  Cool Showcase
                </button>
                <button
                  onClick={() => handleEnterContest("Cute")}
                  className="rounded-xl bg-pink-500 px-4 py-2 text-xs font-bold text-white hover:bg-pink-400"
                >
                  Cute Showcase
                </button>
                <button
                  onClick={() => handleEnterContest("Beautiful")}
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
                >
                  Beauty Showcase
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
