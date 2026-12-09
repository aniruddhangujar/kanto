"use client";

import React, { useRef, useState } from "react";
import { BattleGimmick, MoveData, PokemonInstance, TerrainType, WeatherType } from "@/types/pokemon";
import { getPokemonSpriteUrl, getSpeciesCatchRate } from "@/data/pokemonCatalog";
import { TYPE_COLORS } from "@/data/typeChart";
import {
  applyMegaEvolution,
  calculateCatchProbability,
  calculateDamage,
  canMegaEvolve,
  checkCanAct,
  applyEndOfTurnStatus,
  getDynamaxMaxHp,
  getMaxMoveName,
  revertMegaEvolution,
} from "@/engine/battleEngine";
import { getZMoveName } from "@/data/moves";
import { chiptune } from "@/audio/chiptune";
import BattleVfxCanvas, { BattleVfxEvent } from "@/components/BattleVfxCanvas";
import { Sparkles, Shield, Zap, Swords, Backpack, Users, Footprints, ArrowLeft, Flame } from "lucide-react";

type BattleMenu = "main" | "fight" | "bag" | "pokemon";

interface BattleModalProps {
  title: string;
  isWild: boolean;
  isRaidBoss?: boolean;
  party: PokemonInstance[];
  enemy: PokemonInstance;
  enemyTeam?: PokemonInstance[];
  prizeMoney?: number;
  gimmickMode: BattleGimmick;
  pokeballs: number;
  potions?: number;
  onUpdateParty: (party: PokemonInstance[]) => void;
  onCatchPokemon: (caught: PokemonInstance) => void;
  onUsePokeball: () => void;
  onUsePotion?: () => void;
  onWin: (prizeMoney?: number) => void;
  onClose: () => void;
}

export default function BattleModal({
  title,
  isWild,
  isRaidBoss = false,
  party,
  enemy: initialEnemy,
  enemyTeam: initialEnemyTeam,
  prizeMoney = 0,
  gimmickMode,
  pokeballs,
  potions = 3,
  onUpdateParty,
  onCatchPokemon,
  onUsePokeball,
  onUsePotion,
  onWin,
  onClose,
}: BattleModalProps) {
  const [activeIdx, setActiveIdx] = useState(() => Math.max(0, party.findIndex((p) => p.currentHp > 0)));
  const [enemyTeam, setEnemyTeam] = useState<PokemonInstance[]>(() => {
    const baseTeam =
      initialEnemyTeam && initialEnemyTeam.length > 0 ? initialEnemyTeam : [initialEnemy];
    if (isRaidBoss) {
      return baseTeam.map((foe) => {
        const dMax = getDynamaxMaxHp(foe.maxHp);
        return { ...foe, maxHp: dMax, currentHp: dMax };
      });
    }
    return baseTeam;
  });
  const [enemyIdx, setEnemyIdx] = useState(0);
  const [weather, setWeather] = useState<WeatherType>("none");
  const [terrain, setTerrain] = useState<TerrainType>("none");
  const [gimmickActive, setGimmickActive] = useState<BattleGimmick>("none");
  const [dynamaxTurnsLeft, setDynamaxTurnsLeft] = useState(0);
  const [menu, setMenu] = useState<BattleMenu>("main");
  const [forcedSwitch, setForcedSwitch] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    isRaidBoss
      ? `${title} — A massive Dynamax ${initialEnemy.speciesName} towers before you!`
      : isWild
      ? `${title} — A wild ${initialEnemy.speciesName} appeared!`
      : `${title} — Sent out ${initialEnemy.speciesName}!`,
  ]);
  const [battleOver, setBattleOver] = useState(false);

  // VFX Choreography state
  const [isAnimating, setIsAnimating] = useState(false);
  const [vfxEvent, setVfxEvent] = useState<BattleVfxEvent | null>(null);
  const [playerHit, setPlayerHit] = useState(false);
  const [enemyHit, setEnemyHit] = useState(false);
  const [playerLunge, setPlayerLunge] = useState(false);
  const [enemyLunge, setEnemyLunge] = useState(false);
  const [arenaShake, setArenaShake] = useState(false);
  const [enemyPopup, setEnemyPopup] = useState<{ text: string; sub?: string; id: number } | null>(null);
  const [playerPopup, setPlayerPopup] = useState<{ text: string; sub?: string; id: number } | null>(null);
  const vfxCallbackRef = useRef<(() => void) | null>(null);
  const vfxKeyRef = useRef(1);

  const playerMon = party[activeIdx] || party[0];
  const enemy = enemyTeam[enemyIdx] || enemyTeam[0];
  const isPlayerDynamaxed = dynamaxTurnsLeft > 0;
  const effectiveCatchChance = calculateCatchProbability(enemy, isRaidBoss ? 1.35 : 1.0);

  const pushLogs = (newLogs: string[]) => {
    setLogs((prev) => [...prev.slice(-4), ...newLogs]);
  };

  const triggerVfx = (ev: Omit<BattleVfxEvent, "key">, afterFn: () => void) => {
    setIsAnimating(true);
    vfxCallbackRef.current = afterFn;
    setVfxEvent({ ...ev, key: ++vfxKeyRef.current });
  };

  const handleVfxComplete = () => {
    setPlayerLunge(false);
    setEnemyLunge(false);
    setPlayerHit(false);
    setEnemyHit(false);
    setArenaShake(false);
    setIsAnimating(false);
    const cb = vfxCallbackRef.current;
    vfxCallbackRef.current = null;
    cb?.();
  };

  const applyPlayerDynamaxTick = (partySnapshot: PokemonInstance[], pIdx: number): PokemonInstance[] => {
    if (dynamaxTurnsLeft <= 0) return partySnapshot;
    const nextLeft = dynamaxTurnsLeft - 1;
    setDynamaxTurnsLeft(nextLeft);
    if (nextLeft === 0) {
      setGimmickActive("none");
      const mon = partySnapshot[pIdx];
      if (mon) {
        const normalMax = Math.max(10, Math.round(mon.maxHp / 1.5));
        const ratio = mon.currentHp / Math.max(1, mon.maxHp);
        const reverted: PokemonInstance = {
          ...mon,
          maxHp: normalMax,
          currentHp: Math.max(1, Math.min(normalMax, Math.round(normalMax * ratio))),
        };
        const updated = [...partySnapshot];
        updated[pIdx] = reverted;
        onUpdateParty(updated);
        pushLogs([`${mon.nickname}'s Dynamax energy faded back to normal size!`]);
        return updated;
      }
    }
    return partySnapshot;
  };

  const executeEnemyTurn = (
    currentPlayer: PokemonInstance,
    currentEnemy: PokemonInstance,
    nextWeather: WeatherType,
    nextTerrain: TerrainType,
    partySnapshot: PokemonInstance[],
    playerIdx: number
  ) => {
    if (currentEnemy.currentHp <= 0) return;

    const enemyMove =
      currentEnemy.moves[Math.floor(Math.random() * currentEnemy.moves.length)] || currentEnemy.moves[0];
    const enemyAct = checkCanAct(currentEnemy);
    const turnLogs: string[] = [...enemyAct.logs];
    let updatedEnemy = { ...currentEnemy };
    if (enemyAct.cured) updatedEnemy = { ...updatedEnemy, status: "none" };

    if (!enemyAct.canAct || !enemyMove) {
      pushLogs(turnLogs);
      applyPlayerDynamaxTick(partySnapshot, playerIdx);
      return;
    }

    const eRes = calculateDamage(updatedEnemy, currentPlayer, enemyMove, {
      weather: nextWeather,
      terrain: nextTerrain,
      gimmickActive: isRaidBoss ? "dynamax" : "none",
    });

    setEnemyLunge(true);
    triggerVfx(
      {
        kind: "move",
        moveType: enemyMove.type,
        moveId: enemyMove.id,
        category: enemyMove.category,
        from: "enemy",
        isMaxMove: isRaidBoss,
      },
      () => {
        chiptune.playHit(eRes.effectiveness >= 2);
        setPlayerHit(true);
        if (eRes.effectiveness >= 2 || isRaidBoss) setArenaShake(true);
        setTimeout(() => {
          setPlayerHit(false);
          setArenaShake(false);
        }, 320);

        if (eRes.damage > 0) {
          setPlayerPopup({
            text: `-${eRes.damage}`,
            sub: eRes.isCrit ? "CRIT!" : eRes.effectiveness >= 2 ? "SUPER!" : undefined,
            id: Date.now(),
          });
        }

        let updatedPlayer = {
          ...currentPlayer,
          currentHp: Math.max(0, currentPlayer.currentHp - eRes.damage),
          fainted: currentPlayer.currentHp - eRes.damage <= 0,
        };
        turnLogs.push(...eRes.logs);

        if (updatedPlayer.currentHp > 0) {
          const pEnd = applyEndOfTurnStatus(updatedPlayer);
          const nextHp = Math.max(0, updatedPlayer.currentHp - pEnd.damage);
          updatedPlayer = {
            ...updatedPlayer,
            currentHp: nextHp,
            fainted: nextHp <= 0,
          };
          turnLogs.push(...pEnd.logs);
        }
        if (updatedEnemy.currentHp > 0) {
          const eEnd = applyEndOfTurnStatus(updatedEnemy);
          updatedEnemy = { ...updatedEnemy, currentHp: Math.max(0, updatedEnemy.currentHp - eEnd.damage) };
          turnLogs.push(...eEnd.logs);
        }

        const nextTeam = [...enemyTeam];
        nextTeam[enemyIdx] = updatedEnemy;
        setEnemyTeam(nextTeam);

        let nextParty = [...partySnapshot];
        nextParty[playerIdx] = updatedPlayer;
        onUpdateParty(nextParty);

        if (updatedEnemy.currentHp <= 0) {
          pushLogs(turnLogs);
          handleEnemyFainted(updatedEnemy, nextParty);
          return;
        }

        if (updatedPlayer.currentHp <= 0) {
          setDynamaxTurnsLeft(0);
          nextParty[playerIdx] = revertMegaEvolution(updatedPlayer);
          onUpdateParty(nextParty);
          turnLogs.push(`${updatedPlayer.nickname} fainted!`);
          const nextAlive = nextParty.findIndex((p, idx) => idx !== playerIdx && p.currentHp > 0);
          if (nextAlive === -1) {
            setBattleOver(true);
            turnLogs.push("All your Pokémon fainted! Rushing back to safety...");
            pushLogs(turnLogs);
            setTimeout(() => {
              onUpdateParty(nextParty.map(revertMegaEvolution));
              onClose();
            }, 1200);
            return;
          }
          setForcedSwitch(true);
          setMenu("pokemon");
          turnLogs.push("Choose your next Pokémon!");
        } else {
          nextParty = applyPlayerDynamaxTick(nextParty, playerIdx);
        }

        pushLogs(turnLogs);
      }
    );
  };

  const handleEnemyFainted = (updatedEnemy: PokemonInstance, currentParty: PokemonInstance[]) => {
    const nextTeam = [...enemyTeam];
    nextTeam[enemyIdx] = updatedEnemy;
    setEnemyTeam(nextTeam);

    const expGain = Math.max(20, updatedEnemy.level * (isRaidBoss ? 22 : 12));
    const activeMon = currentParty[activeIdx];
    const nextParty = [...currentParty];
    if (activeMon) {
      let newExp = activeMon.exp + expGain;
      let newLevel = activeMon.level;
      let newNextExp = activeMon.nextLevelExp;
      let newMaxHp = activeMon.maxHp;
      let newCurrentHp = activeMon.currentHp;
      if (newExp >= newNextExp && newLevel < 100) {
        newLevel += 1;
        newExp -= newNextExp;
        newNextExp = Math.floor(newNextExp * 1.25);
        newMaxHp += 3;
        newCurrentHp += 3;
      }
      // Restore normal maxHP after battle if Dynamaxed
      if (dynamaxTurnsLeft > 0) {
        newMaxHp = Math.max(10, Math.round(newMaxHp / 1.5));
        newCurrentHp = Math.min(newMaxHp, newCurrentHp);
        setDynamaxTurnsLeft(0);
      }
      nextParty[activeIdx] = {
        ...activeMon,
        exp: newExp,
        level: newLevel,
        nextLevelExp: newNextExp,
        maxHp: newMaxHp,
        currentHp: newCurrentHp,
      };
      onUpdateParty(nextParty);
    }

    if (enemyIdx + 1 < nextTeam.length) {
      const nextFoe = nextTeam[enemyIdx + 1];
      setEnemyIdx(enemyIdx + 1);
      setMenu("main");
      pushLogs([
        `${updatedEnemy.nickname} fainted! (+${expGain} EXP)`,
        `${title} sent out ${nextFoe.speciesName}!`,
      ]);
      return;
    }

    setBattleOver(true);
    pushLogs([
      `${updatedEnemy.nickname} fainted! (+${expGain} EXP)`,
      isRaidBoss
        ? "Raid Boss defeated! Throw a Poké Ball or claim victory!"
        : prizeMoney > 0
        ? `Victory! Earned ₽${prizeMoney}!`
        : "Victory!",
    ]);
    setTimeout(() => {
      onUpdateParty(nextParty.map(revertMegaEvolution));
      onWin(prizeMoney);
    }, 950);
  };

  const handleToggleGimmick = () => {
    if (gimmickMode === "none" || isAnimating || battleOver) return;
    if (gimmickMode === "dynamax") {
      if (isPlayerDynamaxed) return;
      const dMax = getDynamaxMaxHp(playerMon.maxHp);
      const ratio = playerMon.currentHp / Math.max(1, playerMon.maxHp);
      const updated = party.map((m, i) =>
        i === activeIdx ? { ...m, maxHp: dMax, currentHp: Math.max(1, Math.round(dMax * ratio)) } : m
      );
      onUpdateParty(updated);
      setDynamaxTurnsLeft(3);
      setGimmickActive("dynamax");
      pushLogs([`${playerMon.nickname} grew into a giant Dynamax form! (3 Turns)`]);
      triggerVfx({ kind: "gimmick", from: "player", gimmick: "dynamax" }, () => {});
      return;
    }

    if (gimmickMode === "mega") {
      if (playerMon.megaFormActive) {
        setGimmickActive("mega");
        return;
      }
      const next = gimmickActive === "mega" ? "none" : "mega";
      setGimmickActive(next);
      if (next === "mega") {
        if (canMegaEvolve(playerMon)) {
          const megaRes = applyMegaEvolution(playerMon);
          if (megaRes.transformed) {
            const updated = party.map((m, i) => (i === activeIdx ? megaRes.updated : m));
            onUpdateParty(updated);
          }
          pushLogs([megaRes.message]);
        } else {
          pushLogs([`${playerMon.nickname} resonates with Mega energy!`]);
        }
        triggerVfx({ kind: "gimmick", from: "player", gimmick: "mega" }, () => {});
      }
      return;
    }

    const next = gimmickActive === gimmickMode ? "none" : gimmickMode;
    setGimmickActive(next);
    if (next !== "none") {
      triggerVfx({ kind: "gimmick", from: "player", gimmick: next }, () => {});
    }
  };

  const handleMove = (move: MoveData) => {
    if (battleOver || isAnimating || playerMon.currentHp <= 0) return;
    chiptune.playBlip();

    let nextWeather = weather;
    let nextTerrain = terrain;
    if (move.weatherEffect) nextWeather = move.weatherEffect;
    if (move.terrainEffect) nextTerrain = move.terrainEffect;
    setWeather(nextWeather);
    setTerrain(nextTerrain);

    let currentPlayer = { ...playerMon };
    let updatedEnemy = { ...enemy };
    const turnLogs: string[] = [];
    const activeGimmick = isPlayerDynamaxed ? "dynamax" : gimmickActive;

    const playerAct = checkCanAct(currentPlayer);
    turnLogs.push(...playerAct.logs);
    if (playerAct.cured) {
      currentPlayer = { ...currentPlayer, status: "none" };
    }

    const nextParty = [...party];
    if (playerAct.cured) {
      nextParty[activeIdx] = currentPlayer;
      onUpdateParty(nextParty);
    }

    if (!playerAct.canAct) {
      pushLogs(turnLogs);
      executeEnemyTurn(currentPlayer, updatedEnemy, nextWeather, nextTerrain, nextParty, activeIdx);
      return;
    }

    const res = calculateDamage(currentPlayer, updatedEnemy, move, {
      weather: nextWeather,
      terrain: nextTerrain,
      gimmickActive: activeGimmick,
    });

    setPlayerLunge(true);
    triggerVfx(
      {
        kind: "move",
        moveType: move.type,
        moveId: move.id,
        category: move.category,
        from: "player",
        isMaxMove: activeGimmick === "dynamax",
      },
      () => {
        chiptune.playHit(res.effectiveness >= 2);
        setEnemyHit(true);
        if (res.effectiveness >= 2 || activeGimmick === "dynamax") setArenaShake(true);
        setTimeout(() => {
          setEnemyHit(false);
          setArenaShake(false);
        }, 320);

        if (res.damage > 0) {
          setEnemyPopup({
            text: `-${res.damage}`,
            sub: res.isCrit ? "CRIT!" : res.effectiveness >= 2 ? "SUPER!" : res.effectiveness < 1 ? "RESIST" : undefined,
            id: Date.now(),
          });
        }

        const newEnemyHp = Math.max(0, updatedEnemy.currentHp - res.damage);
        updatedEnemy = { ...updatedEnemy, currentHp: newEnemyHp };
        if (res.drainHeal || res.selfHeal || res.recoilDamage) {
          const hpDelta = (res.drainHeal ?? 0) + (res.selfHeal ?? 0) - (res.recoilDamage ?? 0);
          currentPlayer = {
            ...currentPlayer,
            currentHp: Math.max(1, Math.min(currentPlayer.maxHp, currentPlayer.currentHp + hpDelta)),
          };
          nextParty[activeIdx] = currentPlayer;
          onUpdateParty(nextParty);
        }
        turnLogs.push(...res.logs);
        pushLogs(turnLogs);

        if (updatedEnemy.currentHp <= 0) {
          handleEnemyFainted(updatedEnemy, nextParty);
          return;
        }

        setMenu("main");
        executeEnemyTurn(currentPlayer, updatedEnemy, nextWeather, nextTerrain, nextParty, activeIdx);
      }
    );
  };

  const handleSwitchPokemon = (newIdx: number) => {
    if (battleOver || isAnimating || newIdx === activeIdx) return;
    const target = party[newIdx];
    if (!target || target.currentHp <= 0) return;

    chiptune.playBlip();
    const wasForced = forcedSwitch;
    setDynamaxTurnsLeft(0);
    setGimmickActive("none");
    setActiveIdx(newIdx);
    setForcedSwitch(false);
    setMenu("main");
    pushLogs([`Go! ${target.nickname}!`]);

    if (!wasForced) {
      executeEnemyTurn(target, enemy, weather, terrain, party, newIdx);
    }
  };

  const handleThrowBall = () => {
    if (!isWild || battleOver || isAnimating) return;
    if (pokeballs <= 0) {
      pushLogs(["You are out of Pokéballs!"]);
      return;
    }
    chiptune.playBlip();
    onUsePokeball();
    const caught = Math.random() < effectiveCatchChance;
    triggerVfx({ kind: "catch", from: "player", caught }, () => {
      if (caught) {
        chiptune.playHeal();
        setBattleOver(true);
        const caughtMon: PokemonInstance = isRaidBoss
          ? {
              ...enemy,
              maxHp: Math.max(10, Math.round(enemy.maxHp / 1.5)),
              currentHp: Math.max(10, Math.round(enemy.maxHp / 1.5)),
            }
          : enemy;
        pushLogs([`Gotcha! ${caughtMon.speciesName} was caught!`]);
        setTimeout(() => {
          onCatchPokemon(caughtMon);
          onClose();
        }, 850);
      } else {
        pushLogs([`Oh no! ${enemy.speciesName} broke free! (Catch rate: ${getSpeciesCatchRate(enemy.dexId)})`]);
        setMenu("main");
        executeEnemyTurn(playerMon, enemy, weather, terrain, party, activeIdx);
      }
    });
  };

  const handleUsePotion = () => {
    if (battleOver || isAnimating || potions <= 0 || playerMon.currentHp >= playerMon.maxHp) return;
    chiptune.playHeal();
    onUsePotion?.();
    const healedHp = Math.min(playerMon.maxHp, playerMon.currentHp + 35);
    const updatedPlayer = { ...playerMon, currentHp: healedHp };
    const nextParty = [...party];
    nextParty[activeIdx] = updatedPlayer;
    onUpdateParty(nextParty);
    setPlayerPopup({ text: "+35 HP", id: Date.now() });
    pushLogs([`Used Potion! ${playerMon.nickname} recovered HP.`]);
    setMenu("main");
    executeEnemyTurn(updatedPlayer, enemy, weather, terrain, nextParty, activeIdx);
  };

  const handleRun = () => {
    if (isAnimating) return;
    if (!isWild) {
      pushLogs(["No! There's no running from a Trainer battle!"]);
      return;
    }
    chiptune.playBlip();
    onUpdateParty(party.map(revertMegaEvolution));
    onClose();
  };

  const hpPct = (mon: PokemonInstance) => Math.max(0, Math.min(100, Math.round((mon.currentHp / mon.maxHp) * 100)));
  const hpColor = (pct: number) => (pct > 50 ? "bg-emerald-500" : pct > 20 ? "bg-amber-400" : "bg-rose-500");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden text-slate-100 transition-transform ${
          arenaShake ? "translate-x-1 -translate-y-1" : ""
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                isRaidBoss
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                  : "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
              }`}
            >
              {isRaidBoss ? "Dynamax Raid" : isWild ? "Wild Encounter" : "Trainer Battle"}
            </span>
            <h2 className="font-bold text-sm text-white">{title}</h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {isPlayerDynamaxed && (
              <span className="px-2 py-0.5 rounded bg-rose-500/25 text-rose-300 font-bold">
                DYNAMAX ({dynamaxTurnsLeft}T)
              </span>
            )}
            {weather !== "none" && <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">Weather: {weather}</span>}
            {terrain !== "none" && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">Terrain: {terrain}</span>}
          </div>
        </div>

        {/* Arena with Pixel Attack VFX Overlay */}
        <div className="relative p-6 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 min-h-[268px] flex flex-col justify-between overflow-hidden">
          <BattleVfxCanvas
            vfxEvent={vfxEvent}
            weather={weather}
            terrain={terrain}
            onComplete={handleVfxComplete}
          />

          {/* Enemy Row */}
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3 w-64 shadow-lg">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>
                  {enemy.speciesName} {enemy.shiny ? "★" : ""}
                </span>
                <span className="text-xs text-amber-300">Lv.{enemy.level}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${hpColor(hpPct(enemy))}`} style={{ width: `${hpPct(enemy)}%` }} />
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>{enemy.status !== "none" ? enemy.status.toUpperCase() : enemy.types.join(" / ")}</span>
                <div className="flex items-center gap-1">
                  {enemyTeam.map((foe, idx) => (
                    <span
                      key={foe.uid || idx}
                      className={`w-2.5 h-2.5 rounded-full border border-slate-950 ${
                        foe.currentHp > 0 ? "bg-rose-500" : "bg-slate-600"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="relative flex flex-col items-center">
              {enemyPopup && (
                <div
                  key={enemyPopup.id}
                  className="absolute -top-6 z-30 text-center pointer-events-none animate-bounce"
                >
                  <div className="text-sm font-extrabold text-rose-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)]">
                    {enemyPopup.text}
                  </div>
                  {enemyPopup.sub && (
                    <div className="text-[10px] font-bold text-amber-300">{enemyPopup.sub}</div>
                  )}
                </div>
              )}
              {isRaidBoss && (
                <div className="absolute -inset-2 rounded-full bg-rose-500/20 blur-md animate-pulse pointer-events-none" />
              )}
              <img
                src={getPokemonSpriteUrl(enemy.dexId, enemy.shiny)}
                alt={enemy.speciesName}
                className={`w-28 h-28 object-contain pixelated drop-shadow-[0_10px_12px_rgba(0,0,0,0.6)] transition-all duration-150 ${
                  isRaidBoss ? "scale-125" : ""
                } ${enemyLunge ? "-translate-x-5 translate-y-2" : ""} ${
                  enemyHit ? "brightness-200 contrast-150 translate-x-2" : ""
                }`}
              />
            </div>
          </div>

          {/* Player Row */}
          <div className="relative z-10 flex items-end justify-between gap-4 mt-4">
            <div className="relative flex flex-col items-center">
              {playerPopup && (
                <div
                  key={playerPopup.id}
                  className="absolute -top-6 z-30 text-center pointer-events-none animate-bounce"
                >
                  <div className="text-sm font-extrabold text-amber-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)]">
                    {playerPopup.text}
                  </div>
                  {playerPopup.sub && (
                    <div className="text-[10px] font-bold text-rose-300">{playerPopup.sub}</div>
                  )}
                </div>
              )}
              {isPlayerDynamaxed && (
                <div className="absolute -inset-2 rounded-full bg-rose-500/25 blur-md animate-pulse pointer-events-none" />
              )}
              <img
                src={getPokemonSpriteUrl(playerMon.dexId, playerMon.shiny)}
                alt={playerMon.nickname}
                className={`w-28 h-28 object-contain pixelated drop-shadow-[0_10px_12px_rgba(0,0,0,0.6)] scale-x-[-1] transition-all duration-150 ${
                  isPlayerDynamaxed ? "scale-y-125 scale-x-[-1.25]" : ""
                } ${playerLunge ? "translate-x-6 -translate-y-3" : ""} ${
                  playerHit ? "brightness-200 contrast-150 -translate-x-2" : ""
                }`}
              />
            </div>
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3 w-64 shadow-lg">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>{playerMon.nickname}</span>
                <span className="text-xs text-emerald-300">Lv.{playerMon.level}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${hpColor(hpPct(playerMon))}`} style={{ width: `${hpPct(playerMon)}%` }} />
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>{playerMon.currentHp} / {playerMon.maxHp} HP</span>
                <span>{playerMon.status !== "none" ? playerMon.status.toUpperCase() : playerMon.types.join(" / ")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Battle Log */}
        <div className="px-5 py-2.5 bg-slate-950 border-y border-slate-800 text-xs text-slate-300 space-y-0.5 min-h-[58px]">
          {logs.map((line, i) => (
            <div key={i} className={i === logs.length - 1 ? "text-white font-medium" : "text-slate-400"}>
              {line}
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="p-4 bg-slate-900">
          {menu === "main" && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                disabled={battleOver || isAnimating}
                onClick={() => setMenu("fight")}
                className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 py-3 font-bold text-sm transition"
              >
                <Swords className="w-4 h-4" /> Fight
              </button>
              <button
                disabled={battleOver || isAnimating}
                onClick={() => setMenu("bag")}
                className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 py-3 font-bold text-sm transition"
              >
                <Backpack className="w-4 h-4" /> Bag
              </button>
              <button
                disabled={battleOver || isAnimating}
                onClick={() => setMenu("pokemon")}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-3 font-bold text-sm transition"
              >
                <Users className="w-4 h-4" /> Pokémon
              </button>
              <button
                disabled={battleOver || isAnimating}
                onClick={handleRun}
                className="flex items-center justify-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-600 disabled:opacity-50 py-3 font-bold text-sm transition"
              >
                <Footprints className="w-4 h-4" /> Run
              </button>
            </div>
          )}

          {menu === "fight" && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => setMenu("main")}
                  disabled={isAnimating}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                {gimmickMode !== "none" && (
                  <button
                    onClick={handleToggleGimmick}
                    disabled={isAnimating || (gimmickMode === "dynamax" && isPlayerDynamaxed)}
                    className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition ${
                      gimmickActive === gimmickMode || isPlayerDynamaxed
                        ? "bg-rose-500/25 border-rose-400 text-rose-200 font-bold"
                        : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                    }`}
                  >
                    {gimmickMode === "dynamax" ? <Flame className="w-3.5 h-3.5 text-rose-400" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {gimmickMode === "dynamax"
                      ? isPlayerDynamaxed
                        ? `DYNAMAX (${dynamaxTurnsLeft}T)`
                        : "DYNAMAX!"
                      : gimmickMode.toUpperCase()}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {playerMon.moves.map((m) => {
                  const displayName = isPlayerDynamaxed
                    ? getMaxMoveName(m.type)
                    : gimmickActive === "zmove" && m.category !== "Status"
                    ? getZMoveName(m.type)
                    : m.name;
                  const displayPower = isPlayerDynamaxed
                    ? Math.max(95, Math.floor((m.power || 70) * 1.45))
                    : gimmickActive === "zmove" && m.category !== "Status"
                    ? Math.floor((m.power || 70) * 1.6)
                    : m.power;
                  return (
                    <button
                      key={m.id}
                      disabled={battleOver || isAnimating}
                      onClick={() => handleMove(m)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl border transition text-left disabled:opacity-55 ${
                        isPlayerDynamaxed
                          ? "bg-rose-950/60 hover:bg-rose-900/70 border-rose-500/50"
                          : "bg-slate-800 hover:bg-slate-700 border-slate-700"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{displayName}</div>
                        <div className="text-[11px] text-slate-400">
                          {m.category} • Pow {displayPower || "—"}
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: TYPE_COLORS[m.type] || "#64748b" }}
                      >
                        {m.type}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {menu === "bag" && (
            <div>
              <button
                onClick={() => setMenu("main")}
                disabled={isAnimating}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                {isWild && (
                  <button
                    onClick={handleThrowBall}
                    disabled={pokeballs <= 0 || battleOver || isAnimating}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700"
                  >
                    <div className="text-left">
                      <div className="font-semibold text-sm">Poké Ball</div>
                      <div className="text-[10px] text-sky-300">
                        Catch Chance: {Math.round(effectiveCatchChance * 100)}% (Rate {getSpeciesCatchRate(enemy.dexId)})
                      </div>
                    </div>
                    <span className="text-xs text-amber-300 font-bold">x{pokeballs}</span>
                  </button>
                )}
                <button
                  onClick={handleUsePotion}
                  disabled={potions <= 0 || playerMon.currentHp >= playerMon.maxHp || battleOver || isAnimating}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700"
                >
                  <span className="font-semibold text-sm">Potion (+35 HP)</span>
                  <span className="text-xs text-emerald-300 font-bold">x{potions}</span>
                </button>
              </div>
            </div>
          )}

          {menu === "pokemon" && (
            <div>
              {!forcedSwitch && (
                <button
                  onClick={() => setMenu("main")}
                  disabled={isAnimating}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {party.map((mon, idx) => {
                  const isActive = idx === activeIdx;
                  const isFainted = mon.currentHp <= 0;
                  return (
                    <button
                      key={mon.uid}
                      disabled={isActive || isFainted || battleOver || isAnimating}
                      onClick={() => handleSwitchPokemon(idx)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        isActive
                          ? "bg-indigo-950/60 border-indigo-400"
                          : isFainted
                          ? "bg-slate-900 border-slate-800 opacity-45"
                          : "bg-slate-800 hover:bg-slate-700 border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="truncate">{mon.nickname}</span>
                        <span className="text-slate-400">Lv.{mon.level}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${hpColor(hpPct(mon))}`} style={{ width: `${hpPct(mon)}%` }} />
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400">
                        {isFainted ? "FAINTED" : isActive ? "ACTIVE" : `${mon.currentHp}/${mon.maxHp} HP`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400" /> Animated Pixel VFX & Catch Formula
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3" /> Gen 1–9 Battle Engine Active
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
