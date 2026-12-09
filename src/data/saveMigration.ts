import { DEFAULT_BAG, BagInventory } from "@/data/items";
import { normalizeTrainerCustomization } from "@/data/trainerPresets";
import {
  HMType,
  KantoStoryFlag,
  PokemonInstance,
  QoLSettings,
  RegionId,
  TrainerCustomization,
} from "@/types/pokemon";

export const SAVE_KEY_V2 = "pokemon_world_save_v2";
export const LEGACY_SAVE_KEY_V1 = "pokemon_world_save_v1";

export interface GameSaveV2 {
  version: 2;
  regionId: RegionId;
  zoneId: string;
  spawnPos: { x: number; y: number };
  returnPortal: { zoneId: string; x: number; y: number } | null;
  isChampion: boolean;
  starterDexId: number;
  party: PokemonInstance[];
  pcBox: PokemonInstance[];
  bag: BagInventory;
  money: number;
  badges: string[];
  defeatedTrainers: string[];
  collectedTreasures: string[];
  storyFlags: KantoStoryFlag[];
  discoveredZones: string[];
  defeatedStatics: string[];
  clearedObstacles: string[];
  unlockedHms: HMType[];
  trainer?: TrainerCustomization;
  qol?: QoLSettings;
}

const LEGACY_KANTO_ZONE_MAP: Record<string, string> = {
  forest_village: "viridian_forest",
  cavern: "mt_moon_1f",
  gym_city: "pewter_city",
  sea_route: "route_19",
  underwater_reef: "kanto_seafoam_abyss",
  league_plateau: "indigo_plateau",
};

const VALID_REGIONS = new Set<RegionId>([
  "kanto",
  "johto",
  "hoenn",
  "sinnoh",
  "unova",
  "kalos",
  "alola",
  "galar",
  "paldea",
]);

export function migrateSaveData(raw: Record<string, unknown>): GameSaveV2 {
  const rawRegion = typeof raw.regionId === "string" && VALID_REGIONS.has(raw.regionId as RegionId)
    ? (raw.regionId as RegionId)
    : "kanto";

  let zoneId = typeof raw.zoneId === "string" ? raw.zoneId : "starter_town";
  if (rawRegion === "kanto" && LEGACY_KANTO_ZONE_MAP[zoneId]) {
    zoneId = LEGACY_KANTO_ZONE_MAP[zoneId];
  }

  const party = Array.isArray(raw.party) ? (raw.party as PokemonInstance[]) : [];
  const pcBox = Array.isArray(raw.pcBox) ? (raw.pcBox as PokemonInstance[]) : [];
  const badges = Array.isArray(raw.badges) ? (raw.badges as string[]) : [];
  const rawBag = (raw.bag && typeof raw.bag === "object" ? raw.bag : {}) as BagInventory;
  const bag: BagInventory = { ...DEFAULT_BAG, ...rawBag };

  const starterDexId =
    typeof raw.starterDexId === "number"
      ? raw.starterDexId
      : party[0]?.dexId && [1, 4, 7, 25].includes(party[0].dexId)
      ? party[0].dexId
      : 4;

  const unlockedHmsSet = new Set<HMType>(
    Array.isArray(raw.unlockedHms) ? (raw.unlockedHms as HMType[]) : []
  );
  if ((bag["hm-cut"] ?? 0) > 0) unlockedHmsSet.add("Cut");
  if ((bag["hm-fly"] ?? 0) > 0) unlockedHmsSet.add("Fly");
  if ((bag["hm-surf"] ?? 0) > 0) unlockedHmsSet.add("Surf");
  if ((bag["hm-strength"] ?? 0) > 0) unlockedHmsSet.add("Strength");
  if ((bag["hm-flash"] ?? 0) > 0) unlockedHmsSet.add("Flash");
  if ((bag["hm-rock-smash"] ?? 0) > 0) unlockedHmsSet.add("Rock Smash");
  if ((bag["hm-waterfall"] ?? 0) > 0) unlockedHmsSet.add("Waterfall");
  if ((bag["hm-dive"] ?? 0) > 0) unlockedHmsSet.add("Dive");

  const storyFlagsSet = new Set<KantoStoryFlag>(
    Array.isArray(raw.storyFlags) ? (raw.storyFlags as KantoStoryFlag[]) : []
  );
  if (Boolean(raw.isChampion)) {
    storyFlagsSet.add("hall_of_fame");
  }

  const discoveredSet = new Set<string>(
    Array.isArray(raw.discoveredZones) ? (raw.discoveredZones as string[]) : ["starter_town"]
  );
  discoveredSet.add("starter_town");
  discoveredSet.add(zoneId);

  const spawnPos =
    raw.spawnPos &&
    typeof (raw.spawnPos as { x?: number }).x === "number" &&
    typeof (raw.spawnPos as { y?: number }).y === "number"
      ? (raw.spawnPos as { x: number; y: number })
      : { x: 560, y: 420 };

  return {
    version: 2,
    regionId: rawRegion,
    zoneId,
    spawnPos,
    returnPortal:
      raw.returnPortal && typeof raw.returnPortal === "object"
        ? (raw.returnPortal as { zoneId: string; x: number; y: number })
        : null,
    isChampion: Boolean(raw.isChampion),
    starterDexId,
    party,
    pcBox,
    bag,
    money: typeof raw.money === "number" ? raw.money : 3000,
    badges,
    defeatedTrainers: Array.isArray(raw.defeatedTrainers)
      ? (raw.defeatedTrainers as string[])
      : [],
    collectedTreasures: Array.isArray(raw.collectedTreasures)
      ? (raw.collectedTreasures as string[])
      : [],
    storyFlags: Array.from(storyFlagsSet),
    discoveredZones: Array.from(discoveredSet),
    defeatedStatics: Array.isArray(raw.defeatedStatics)
      ? (raw.defeatedStatics as string[])
      : [],
    clearedObstacles: Array.isArray(raw.clearedObstacles)
      ? (raw.clearedObstacles as string[])
      : [],
    unlockedHms: Array.from(unlockedHmsSet),
    trainer: raw.trainer
      ? normalizeTrainerCustomization(raw.trainer as Partial<TrainerCustomization>)
      : undefined,
    qol: raw.qol as QoLSettings | undefined,
  };
}
