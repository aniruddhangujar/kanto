import { getTypeEffectiveness } from "@/data/typeChart";
import { EVOLUTION_RULES, getSpeciesCatchRate, getSpeciesTemplate, calcMaxHp } from "@/data/pokemonCatalog";
import { getZMoveName } from "@/data/moves";
import { KANTO_EVOLUTION_RULES, KANTO_MEGA_FORMS, STONE_BRANCH_EVOLUTIONS } from "@/data/kantoSpecies";
import { BattleGimmick, MoveData, PokemonInstance, PokemonType, TerrainType, WeatherType } from "@/types/pokemon";

export const MAX_MOVE_NAMES: Record<PokemonType, string> = {
  Normal: "Max Strike",
  Fire: "Max Flare",
  Water: "Max Geyser",
  Grass: "Max Overgrowth",
  Electric: "Max Lightning",
  Ice: "Max Hailstorm",
  Fighting: "Max Knuckle",
  Poison: "Max Ooze",
  Ground: "Max Quake",
  Flying: "Max Airstream",
  Psychic: "Max Mindstorm",
  Bug: "Max Flutterby",
  Rock: "Max Rockfall",
  Ghost: "Max Phantasm",
  Dragon: "Max Wyrmwind",
  Dark: "Max Darkness",
  Steel: "Max Steelspike",
  Fairy: "Max Starfall",
};

export function getMaxMoveName(type: PokemonType): string {
  return MAX_MOVE_NAMES[type] || "Max Strike";
}

export function getDynamaxMaxHp(baseMaxHp: number): number {
  return Math.max(1, Math.floor(baseMaxHp * 1.5));
}

export function canMegaEvolve(mon: PokemonInstance): boolean {
  return Boolean(KANTO_MEGA_FORMS[mon.dexId]) && !mon.megaFormActive;
}

export function applyMegaEvolution(mon: PokemonInstance): {
  transformed: boolean;
  updated: PokemonInstance;
  message: string;
} {
  if (mon.megaFormActive) {
    return { transformed: false, updated: mon, message: `${mon.nickname} has already Mega Evolved!` };
  }
  const mega = KANTO_MEGA_FORMS[mon.dexId];
  if (!mega) {
    return { transformed: false, updated: mon, message: `${mon.nickname} channels Mega energy!` };
  }
  const updated: PokemonInstance = {
    ...mon,
    megaFormActive: true,
    formId: mega.formId,
    originalSpeciesName: mon.originalSpeciesName ?? mon.speciesName,
    originalTypes: mon.originalTypes ?? mon.types,
    originalBaseStats: mon.originalBaseStats ?? mon.baseStats,
    originalAbility: mon.originalAbility ?? mon.ability,
    speciesName: mega.name,
    types: mega.types,
    baseStats: mega.baseStats,
    ability: mega.ability,
  };
  return {
    transformed: true,
    updated,
    message: `${mon.nickname} Mega Evolved into ${mega.name}! (Ability: ${mega.ability})`,
  };
}

export function revertMegaEvolution(mon: PokemonInstance): PokemonInstance {
  if (!mon.megaFormActive) return mon;
  return {
    ...mon,
    megaFormActive: false,
    formId: undefined,
    speciesName: mon.originalSpeciesName ?? mon.speciesName,
    types: mon.originalTypes ?? mon.types,
    baseStats: mon.originalBaseStats ?? mon.baseStats,
    ability: mon.originalAbility ?? mon.ability,
  };
}

export function calculateCatchProbability(
  enemy: PokemonInstance,
  ballMultiplier = 1,
  speciesCatchRate?: number
): number {
  if (ballMultiplier >= 255) return 1;
  const catchRate = speciesCatchRate ?? enemy.catchRate ?? getSpeciesCatchRate(enemy.dexId);
  const hpFactor = Math.max(0.2, (3 * enemy.maxHp - 2 * enemy.currentHp) / Math.max(1, 3 * enemy.maxHp));
  const statusBonus =
    enemy.status === "sleep" || enemy.status === "freeze"
      ? 2.0
      : enemy.status !== "none"
      ? 1.5
      : 1.0;
  const raw = ((catchRate * ballMultiplier * hpFactor * statusBonus) / 255) * 0.95;
  return Math.max(0.05, Math.min(0.98, raw));
}

export interface StatStages {
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export const DEFAULT_STAT_STAGES: StatStages = {
  atk: 0,
  def: 0,
  spa: 0,
  spd: 0,
  spe: 0,
};

export function getStageMultiplier(stage: number): number {
  const clamped = Math.max(-6, Math.min(6, stage));
  return clamped >= 0 ? (2 + clamped) / 2 : 2 / (2 - clamped);
}

export function checkCanAct(pokemon: PokemonInstance): { canAct: boolean; logs: string[]; cured?: boolean } {
  if (pokemon.status === "sleep") {
    if (Math.random() < 0.35) {
      return { canAct: true, cured: true, logs: [`${pokemon.nickname} woke up!`] };
    }
    return { canAct: false, logs: [`${pokemon.nickname} is fast asleep.`] };
  }
  if (pokemon.status === "freeze") {
    if (Math.random() < 0.25) {
      return { canAct: true, cured: true, logs: [`${pokemon.nickname} thawed out!`] };
    }
    return { canAct: false, logs: [`${pokemon.nickname} is frozen solid!`] };
  }
  if (pokemon.status === "paralysis") {
    if (Math.random() < 0.25) {
      return { canAct: false, logs: [`${pokemon.nickname} is paralyzed! It can't move!`] };
    }
  }
  return { canAct: true, logs: [] };
}

export function applyEndOfTurnStatus(pokemon: PokemonInstance): { damage: number; logs: string[] } {
  if (pokemon.currentHp <= 0) return { damage: 0, logs: [] };
  if (pokemon.status === "burn") {
    const dmg = Math.max(1, Math.floor(pokemon.maxHp / 16));
    return { damage: dmg, logs: [`${pokemon.nickname} is hurt by its burn! (-${dmg} HP)`] };
  }
  if (pokemon.status === "poison") {
    const dmg = Math.max(1, Math.floor(pokemon.maxHp / 8));
    return { damage: dmg, logs: [`${pokemon.nickname} is hurt by poison! (-${dmg} HP)`] };
  }
  return { damage: 0, logs: [] };
}

export interface BattleContext {
  weather: WeatherType;
  terrain: TerrainType;
  gimmickActive: BattleGimmick;
  attackerStages?: StatStages;
  defenderStages?: StatStages;
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  isCrit: boolean;
  missed: boolean;
  drainHeal?: number;
  recoilDamage?: number;
  selfHeal?: number;
  logs: string[];
}

export function calcStat(base: number, iv: number, ev: number, level: number): number {
  return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
}

export function calculateDamage(
  attacker: PokemonInstance,
  defender: PokemonInstance,
  move: MoveData,
  ctx: BattleContext
): DamageResult {
  const logs: string[] = [];

  if (Math.random() * 100 > move.accuracy) {
    return { damage: 0, effectiveness: 1, isCrit: false, missed: true, logs: [`${attacker.nickname}'s ${move.name} missed!`] };
  }

  if (move.category === "Status") {
    const selfHeal = move.healSelfPct
      ? Math.max(1, Math.floor((attacker.maxHp * move.healSelfPct) / 100))
      : undefined;
    const statusLogs = [`${attacker.nickname} used ${move.name}!`];
    if (selfHeal) {
      statusLogs.push(`${attacker.nickname} restored ${selfHeal} HP!`);
    }
    return { damage: 0, effectiveness: 1, isCrit: false, missed: false, selfHeal, logs: statusLogs };
  }

  // One-Hit KO moves (Fissure, Guillotine, Horn Drill)
  if (move.ohko) {
    const effectiveness = getTypeEffectiveness(move.type, defender.types);
    if (effectiveness === 0) {
      return {
        damage: 0,
        effectiveness: 0,
        isCrit: false,
        missed: false,
        logs: [`${attacker.nickname} used ${move.name}!`, `It doesn't affect ${defender.nickname}...`],
      };
    }
    return {
      damage: defender.maxHp,
      effectiveness,
      isCrit: false,
      missed: false,
      logs: [`${attacker.nickname} used ${move.name}!`, "It's a one-hit KO!"],
    };
  }

  const isPhysical = move.category === "Physical";
  let atkStat = isPhysical
    ? calcStat(attacker.baseStats.atk, attacker.ivs.atk, attacker.evs.atk, attacker.level)
    : calcStat(attacker.baseStats.spa, attacker.ivs.spa, attacker.evs.spa, attacker.level);

  let defStat = isPhysical
    ? calcStat(defender.baseStats.def, defender.ivs.def, defender.evs.def, defender.level)
    : calcStat(defender.baseStats.spd, defender.ivs.spd, defender.evs.spd, defender.level);

  if (ctx.attackerStages) {
    atkStat = Math.floor(atkStat * getStageMultiplier(isPhysical ? ctx.attackerStages.atk : ctx.attackerStages.spa));
  }
  if (ctx.defenderStages) {
    defStat = Math.floor(defStat * getStageMultiplier(isPhysical ? ctx.defenderStages.def : ctx.defenderStages.spd));
  }

  if (attacker.status === "burn" && isPhysical) {
    atkStat = Math.floor(atkStat * 0.5);
  }

  // Gimmick boosts
  let power = move.power;
  if (ctx.gimmickActive === "mega") {
    atkStat = Math.floor(atkStat * 1.25);
  } else if (ctx.gimmickActive === "zmove") {
    power = Math.floor(power * 1.6);
  } else if (ctx.gimmickActive === "dynamax") {
    power = Math.max(95, Math.floor(power * 1.45));
  }

  // Ability: Blaze / Torrent / Overgrow / Swarm
  if (attacker.currentHp <= attacker.maxHp / 3) {
    if (
      (attacker.ability === "Blaze" && move.type === "Fire") ||
      (attacker.ability === "Torrent" && move.type === "Water") ||
      (attacker.ability === "Overgrow" && move.type === "Grass") ||
      (attacker.ability === "Swarm" && move.type === "Bug")
    ) {
      power = Math.floor(power * 1.5);
    }
  }

  // Ability: Levitate
  if (defender.ability === "Levitate" && move.type === "Ground") {
    return {
      damage: 0,
      effectiveness: 0,
      isCrit: false,
      missed: false,
      logs: [`${defender.nickname}'s Levitate makes Ground moves miss!`],
    };
  }

  // Weather modifiers
  let weatherMod = 1;
  if (ctx.weather === "sun") {
    if (move.type === "Fire") weatherMod = 1.5;
    if (move.type === "Water") weatherMod = 0.5;
  } else if (ctx.weather === "rain") {
    if (move.type === "Water") weatherMod = 1.5;
    if (move.type === "Fire") weatherMod = 0.5;
  }

  // Terrain modifiers
  let terrainMod = 1;
  if (ctx.terrain === "electric" && move.type === "Electric") terrainMod = 1.3;
  if (ctx.terrain === "grassy" && move.type === "Grass") terrainMod = 1.3;
  if (ctx.terrain === "psychic" && move.type === "Psychic") terrainMod = 1.3;

  // STAB & Terastallization
  const hasStab = attacker.types.includes(move.type);
  let stab = hasStab ? 1.5 : 1;
  if (ctx.gimmickActive === "tera" && attacker.teraType === move.type) {
    stab = hasStab ? 2.0 : 1.5;
  }

  const effectiveness = getTypeEffectiveness(move.type, defender.types);
  const critRate = move.highCrit ? 0.125 : 0.0625;
  const isCrit = Math.random() < critRate;
  const critMod = isCrit ? 1.5 : 1;
  const randomFactor = 0.85 + Math.random() * 0.15;

  const baseDamage = Math.floor(
    (((2 * attacker.level) / 5 + 2) * power * (atkStat / Math.max(1, defStat))) / 50 + 2
  );

  let finalDamage = Math.floor(baseDamage * stab * effectiveness * weatherMod * terrainMod * critMod * randomFactor);
  if (effectiveness > 0 && finalDamage < 1) finalDamage = 1;

  // Sturdy
  if (defender.ability === "Sturdy" && defender.currentHp === defender.maxHp && finalDamage >= defender.maxHp) {
    finalDamage = defender.maxHp - 1;
    logs.push(`${defender.nickname} endured the hit with Sturdy!`);
  }

  const drainHeal =
    move.drainPct && finalDamage > 0
      ? Math.max(1, Math.floor((finalDamage * move.drainPct) / 100))
      : undefined;
  const recoilDamage =
    move.recoilPct && finalDamage > 0
      ? Math.max(1, Math.floor((finalDamage * move.recoilPct) / 100))
      : undefined;

  if (ctx.gimmickActive === "dynamax") {
    logs.unshift(`${attacker.nickname} unleashed ${getMaxMoveName(move.type)}!`);
  } else if (ctx.gimmickActive === "zmove") {
    logs.unshift(`${attacker.nickname} unleashed Z-Move ${getZMoveName(move.type)}!`);
  } else {
    logs.unshift(`${attacker.nickname} used ${move.name}!`);
  }
  if (isCrit) logs.push("A critical hit!");
  if (effectiveness >= 2) logs.push("It's super effective!");
  else if (effectiveness > 0 && effectiveness < 1) logs.push("It's not very effective...");
  else if (effectiveness === 0) logs.push(`It doesn't affect ${defender.nickname}...`);
  if (drainHeal) logs.push(`${attacker.nickname} drained ${drainHeal} HP!`);
  if (recoilDamage) logs.push(`${attacker.nickname} took ${recoilDamage} recoil damage!`);

  return {
    damage: finalDamage,
    effectiveness,
    isCrit,
    missed: false,
    drainHeal,
    recoilDamage,
    logs,
  };
}

function applyEvolutionTarget(mon: PokemonInstance, targetDexId: number): {
  evolved: boolean;
  updated: PokemonInstance;
  message: string;
} {
  const target = getSpeciesTemplate(targetDexId);
  const newMaxHp = calcMaxHp(target.baseStats.hp, mon.ivs.hp, mon.evs.hp, mon.level);
  const updated: PokemonInstance = {
    ...mon,
    dexId: target.dexId,
    speciesName: target.name,
    nickname: mon.nickname === mon.speciesName ? target.name : mon.nickname,
    types: target.types,
    baseStats: target.baseStats,
    ability: target.ability,
    maxHp: newMaxHp,
    currentHp: Math.min(newMaxHp, mon.currentHp + Math.max(0, newMaxHp - mon.maxHp)),
  };

  return {
    evolved: true,
    updated,
    message: `What? ${mon.nickname} evolved into ${target.name}!`,
  };
}

export function evolvePokemon(
  mon: PokemonInstance,
  viaLinkingCordOrItem: boolean | string = false
): { evolved: boolean; updated: PokemonInstance; message: string } {
  const isLinkCord =
    viaLinkingCordOrItem === true ||
    viaLinkingCordOrItem === "link-cable" ||
    viaLinkingCordOrItem === "linking_cord";
  const stoneItemId =
    typeof viaLinkingCordOrItem === "string" && !isLinkCord ? viaLinkingCordOrItem : undefined;

  // 1. Check Stone Branch Evolutions (Eevee, Gloom, Poliwhirl, Slowpoke)
  const branchTarget = stoneItemId ? STONE_BRANCH_EVOLUTIONS[mon.dexId]?.[stoneItemId] : undefined;
  if (branchTarget !== undefined) {
    return applyEvolutionTarget(mon, branchTarget);
  }

  // 2. Check Kanto + National Evolution Rules
  const kantoRule = KANTO_EVOLUTION_RULES[mon.dexId];
  const baseRule = EVOLUTION_RULES[mon.dexId];

  if (kantoRule) {
    if (kantoRule.method.endsWith("-stone")) {
      if (stoneItemId && stoneItemId === kantoRule.method) {
        return applyEvolutionTarget(mon, kantoRule.targetDexId);
      }
      return {
        evolved: false,
        updated: mon,
        message: `${mon.nickname} needs a ${kantoRule.method.replace("-", " ")} to evolve!`,
      };
    }
    if (kantoRule.method === "linking_cord") {
      if (isLinkCord) {
        return applyEvolutionTarget(mon, kantoRule.targetDexId);
      }
      return {
        evolved: false,
        updated: mon,
        message: `${mon.nickname} needs a Linking Cord to evolve!`,
      };
    }
    if (kantoRule.method === "level") {
      if (!kantoRule.levelReq || mon.level >= kantoRule.levelReq) {
        return applyEvolutionTarget(mon, kantoRule.targetDexId);
      }
      return {
        evolved: false,
        updated: mon,
        message: `${mon.nickname} needs Lv.${kantoRule.levelReq} to evolve.`,
      };
    }
  }

  if (!baseRule) {
    return { evolved: false, updated: mon, message: `${mon.nickname} cannot evolve right now.` };
  }
  if (baseRule.method === "linking_cord" && !isLinkCord) {
    return { evolved: false, updated: mon, message: `${mon.nickname} needs a Linking Cord to evolve!` };
  }
  if (baseRule.method === "level" && baseRule.levelReq && mon.level < baseRule.levelReq) {
    return { evolved: false, updated: mon, message: `${mon.nickname} needs Lv.${baseRule.levelReq} to evolve.` };
  }

  return applyEvolutionTarget(mon, baseRule.targetDexId);
}

