"use client";

import React, { useState } from "react";
import { ITEM_CATALOG, ITEM_BY_ID, BagInventory, ItemCategory } from "@/data/items";
import { HM_TO_MOVE, MOVES_DB, TM_TO_MOVE } from "@/data/moves";
import { calcMaxHp } from "@/data/pokemonCatalog";
import { PokemonInstance } from "@/types/pokemon";
import { evolvePokemon } from "@/engine/battleEngine";
import { ShoppingBag, Store, X, Sparkles, Coins } from "lucide-react";

interface BagAndMartModalProps {
  initialTab?: "bag" | "mart";
  bag: BagInventory;
  money: number;
  party: PokemonInstance[];
  onClose: () => void;
  onUpdateBag: (bag: BagInventory) => void;
  onUpdateMoney: (money: number) => void;
  onUpdateParty: (party: PokemonInstance[]) => void;
}

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  pokeballs: "Poké Balls",
  medicine: "Medicine",
  status: "Status Heals",
  evolution: "Evo & Link",
  tms: "TMs",
  berries: "Berries",
  key: "Key Items",
};

export function BagAndMartModal({
  initialTab = "bag",
  bag,
  money,
  party,
  onClose,
  onUpdateBag,
  onUpdateMoney,
  onUpdateParty,
}: BagAndMartModalProps) {
  const [tab, setTab] = useState<"bag" | "mart">(initialTab);
  const [category, setCategory] = useState<ItemCategory>("pokeballs");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("Select an item to use or buy.");

  const martItems = ITEM_CATALOG.filter((i) => i.price > 0);
  const bagItems = ITEM_CATALOG.filter((i) => (bag[i.id] ?? 0) > 0 && i.category === category);

  const handleBuy = (itemId: string) => {
    const item = ITEM_BY_ID[itemId];
    if (!item || item.price <= 0) return;
    if (money < item.price) {
      setMessage(`Not enough Pokédollars for ${item.name}!`);
      return;
    }
    onUpdateMoney(money - item.price);
    onUpdateBag({ ...bag, [itemId]: (bag[itemId] ?? 0) + 1 });
    setMessage(`Bought 1x ${item.name} for ₽${item.price}!`);
  };

  const handleUseOnPokemon = (itemId: string, partyIndex: number) => {
    const item = ITEM_BY_ID[itemId];
    const target = party[partyIndex];
    if (!item || !target || (bag[itemId] ?? 0) <= 0) return;

    const updatedParty = [...party];
    let used = false;
    let consumeItem = true;

    const taughtMoveId = item.teachesMoveId ?? TM_TO_MOVE[item.id] ?? HM_TO_MOVE[item.id];
    const isReusableHm = Boolean(HM_TO_MOVE[item.id]);

    if (item.category === "key") {
      setMessage(`${item.name}: ${item.description} (Active automatically in the overworld!)`);
      return;
    } else if (item.id === "rare-candy" && target.level < 100) {
      const nextLevel = target.level + 1;
      const newMaxHp = calcMaxHp(target.baseStats.hp, target.ivs.hp, target.evs.hp, nextLevel);
      let leveled: PokemonInstance = {
        ...target,
        level: nextLevel,
        maxHp: newMaxHp,
        currentHp: Math.min(newMaxHp, target.currentHp + Math.max(1, newMaxHp - target.maxHp)),
      };
      const evoCheck = evolvePokemon(leveled, false);
      if (evoCheck.evolved) {
        leveled = evoCheck.updated;
        setMessage(`${target.nickname} grew to Lv.${nextLevel}! ${evoCheck.message}`);
      } else {
        setMessage(`${target.nickname} grew to Lv.${nextLevel}!`);
      }
      updatedParty[partyIndex] = leveled;
      used = true;
    } else if (taughtMoveId && MOVES_DB[taughtMoveId]) {
      const moveObj = MOVES_DB[taughtMoveId];
      if (target.moves.some((m) => m.id === moveObj.id)) {
        setMessage(`${target.nickname} already knows ${moveObj.name}!`);
        return;
      }
      const nextMoves =
        target.moves.length < 4
          ? [...target.moves, moveObj]
          : [...target.moves.slice(1), moveObj];
      updatedParty[partyIndex] = { ...target, moves: nextMoves };
      used = true;
      consumeItem = !isReusableHm;
      setMessage(
        `${target.nickname} learned ${moveObj.name}!${isReusableHm ? " (HM is reusable)" : ""}`
      );
    } else if (item.revive && target.currentHp <= 0) {
      updatedParty[partyIndex] = {
        ...target,
        currentHp: Math.max(1, Math.floor(target.maxHp / 2)),
        fainted: false,
        status: "none",
      };
      used = true;
      setMessage(`${target.nickname} was revived!`);
    } else if (item.healHp && target.currentHp > 0 && target.currentHp < target.maxHp) {
      updatedParty[partyIndex] = {
        ...target,
        currentHp: Math.min(target.maxHp, target.currentHp + item.healHp),
      };
      used = true;
      setMessage(`Restored HP to ${target.nickname}!`);
    } else if (item.curesStatus && target.status !== "none") {
      if (item.curesStatus === "all" || item.curesStatus === target.status) {
        updatedParty[partyIndex] = { ...target, status: "none" };
        used = true;
        setMessage(`Cured ${target.nickname}'s status condition!`);
      } else {
        setMessage(`${item.name} won't cure ${target.nickname}'s ${target.status}.`);
      }
    } else if (item.evolvesVia === "link-cable") {
      const res = evolvePokemon(target, "link-cable");
      if (res.evolved) {
        updatedParty[partyIndex] = res.updated;
        used = true;
        setMessage(`Link Cable worked! ${target.speciesName} evolved into ${res.updated.speciesName}!`);
      } else {
        setMessage(`${target.nickname} cannot evolve with a Link Cable right now.`);
      }
    } else if (item.evolvesVia) {
      const res = evolvePokemon(target, item.evolvesVia);
      if (res.evolved) {
        updatedParty[partyIndex] = res.updated;
        used = true;
        setMessage(`${target.speciesName} evolved into ${res.updated.speciesName}!`);
      } else {
        setMessage(`${item.name} has no effect on ${target.nickname}.`);
      }
    } else {
      setMessage(`Cannot use ${item.name} on ${target.nickname} right now.`);
    }

    if (used) {
      onUpdateParty(updatedParty);
      if (consumeItem) {
        const nextCount = (bag[itemId] ?? 1) - 1;
        const nextBag = { ...bag, [itemId]: nextCount };
        if (nextCount <= 0) setSelectedItemId(null);
        onUpdateBag(nextBag);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-amber-400/30 bg-slate-900/95 text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/80 bg-slate-800/80 px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab("bag")}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                tab === "bag" ? "bg-amber-500 text-slate-950" : "bg-slate-700/60 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Bag
            </button>
            <button
              onClick={() => setTab("mart")}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                tab === "mart" ? "bg-sky-500 text-slate-950" : "bg-slate-700/60 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Store className="h-4 w-4" />
              Poké Mart
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-sm font-bold text-amber-300 border border-amber-400/30">
              <Coins className="h-4 w-4" />₽{money.toLocaleString()}
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-lg bg-slate-800/70 border border-slate-700 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{message}</span>
          </div>

          {tab === "bag" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      setSelectedItemId(null);
                    }}
                    className={`w-full text-left rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      category === cat
                        ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                        : "bg-slate-800/50 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div className="md:col-span-2 space-y-3">
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {bagItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                      No items in {CATEGORY_LABELS[category]}. Visit the Poké Mart tab to stock up!
                    </div>
                  ) : (
                    bagItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`w-full flex items-center justify-between rounded-xl border p-3 text-left transition ${
                          selectedItemId === item.id
                            ? "border-amber-400 bg-amber-500/10"
                            : "border-slate-700/80 bg-slate-800/50 hover:bg-slate-800"
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{item.name}</div>
                          <div className="text-[11px] text-slate-400">{item.description}</div>
                        </div>
                        <span className="ml-3 shrink-0 rounded-full bg-slate-700 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                          x{bag[item.id]}
                        </span>
                      </button>
                    ))
                  )}
                </div>

                {selectedItemId && (
                  <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-3">
                    <div className="text-xs font-semibold text-slate-300 mb-2">
                      Use {ITEM_BY_ID[selectedItemId]?.name} on which Party Pokémon?
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {party.map((mon, idx) => (
                        <button
                          key={mon.uid}
                          onClick={() => handleUseOnPokemon(selectedItemId, idx)}
                          className="rounded-lg border border-slate-600 bg-slate-900/70 p-2 text-left hover:border-amber-400 transition"
                        >
                          <div className="text-xs font-bold text-white truncate">{mon.nickname}</div>
                          <div className="text-[10px] text-slate-400">
                            HP {mon.currentHp}/{mon.maxHp} {mon.status !== "none" ? `• ${mon.status.toUpperCase()}` : ""}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1">
              {martItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-slate-800/60 p-3"
                >
                  <div className="pr-2">
                    <div className="text-sm font-bold text-white">{item.name}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-2">{item.description}</div>
                    <div className="mt-1 text-[10px] text-slate-500">In Bag: {bag[item.id] ?? 0}</div>
                  </div>
                  <button
                    onClick={() => handleBuy(item.id)}
                    className="shrink-0 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition"
                  >
                    ₽{item.price}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
