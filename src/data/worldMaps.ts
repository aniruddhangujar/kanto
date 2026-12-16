import {
  CanonSource,
  EncounterMethod,
  HMType,
  KantoStoryFlag,
  OverworldTraversalMode,
  RegionId,
  RegionInfo,
} from "@/types/pokemon";
import { getCompleteKantoZones } from "./kanto";
import { expandOpenWorldZones } from "./openWorldExpander";
import { buildRegionalTownBundle } from "./regionalTowns";

const regionZonesCache = new Map<RegionId, Record<string, WorldZone>>();

export type ZoneType =
  | "town"
  | "route"
  | "village"
  | "cave"
  | "city"
  | "sea"
  | "underwater"
  | "mountain"
  | "league"
  | "interior";

export type InteriorKind =
  | "pokecenter"
  | "pokemart"
  | "gym"
  | "boutique"
  | "daycare"
  | "lab"
  | "house";

export type BiomeType = "town" | "forest" | "mountain" | "cave" | "sea" | "underwater" | "league";

export interface WildEncounterEntry {
  dexId: number;
  minLevel: number;
  maxLevel: number;
  weight: number;
}

export interface RectArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ZoneExit {
  id: string;
  label: string;
  rect: RectArea;
  targetZoneId: string;
  targetX: number;
  targetY: number;
  direction: "north" | "south" | "east" | "west" | "door";
  requiredBadges?: number;
  requiredHm?: HMType;
  requiredStoryFlag?: KantoStoryFlag;
  requiredItem?: string;
  requiredTraversal?: OverworldTraversalMode;
  blockedMessage?: string;
}

export type BuildingStyle =
  | "elm_lab"
  | "player_house"
  | "johto_house"
  | "pokecenter"
  | "pokemart"
  | "gym"
  | "boutique"
  | "daycare"
  | "game_corner"
  | "regional_lab"
  | "regional_house"
  | "hoenn_lab"
  | "hoenn_house"
  | "sinnoh_house"
  | "unova_lab"
  | "unova_house"
  | "kalos_townhouse"
  | "alola_hut"
  | "galar_cottage"
  | "galar_stadium"
  | "paldea_villa"
  | "paldea_lighthouse"
  | "johto_pagoda"
  | "devon_hq"
  | "train_station"
  | "olive_mill"
  | "default";

export type TerrainZoneKind =
  | "sand"
  | "cobble"
  | "wood_stage"
  | "battle_court"
  | "plaza"
  | "geoglyph"
  | "olive_field"
  | "rail_track"
  | "bridge"
  | "dock";

export interface TerrainZone {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: TerrainZoneKind;
}

export type LandmarkKind =
  | "moving_truck"
  | "fountain"
  | "lighthouse"
  | "rhyhorn_paddock"
  | "wooloo_pasture"
  | "tiki_torch"
  | "standing_stone"
  | "mine_cart"
  | "streetlamp"
  | "archway"
  | "giant_olive"
  | "sprout_pillar"
  | "pier_post";

export interface WorldLandmark {
  id: string;
  x: number;
  y: number;
  kind: LandmarkKind;
  label?: string;
}

export type TreeStyle = "oak" | "pine" | "sakura" | "snow" | "palm" | "olive" | "birch";

export interface WorldBuilding {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roofColor: number;
  wallColor: number;
  style?: BuildingStyle;
  doorRect: RectArea;
  targetZoneId: string;
  targetX: number;
  targetY: number;
  requiredBadges?: number;
  requiredStoryFlags?: KantoStoryFlag[];
  blockedMessage?: string;
}

export const STORY_FLAG_REQUIREMENT_LABELS: Partial<Record<KantoStoryFlag, string>> = {
  brock_defeated: "Defeat Brock (Pewter Gym)",
  misty_defeated: "Defeat Misty (Cerulean Gym)",
  surge_defeated: "Defeat Lt. Surge (Vermilion Gym)",
  erika_defeated: "Defeat Erika (Celadon Gym)",
  koga_defeated: "Defeat Koga (Fuchsia Gym)",
  sabrina_defeated: "Defeat Sabrina (Saffron Gym)",
  blaine_defeated: "Defeat Blaine (7th Gym — Cinnabar Island)",
  silph_scope_obtained: "Clear Team Rocket Hideout (Celadon Game Corner)",
  pokemon_tower_cleared: "Rescue Mr. Fuji at Pokémon Tower (Lavender Town)",
  silph_co_liberated: "Liberate Silph Co. from Team Rocket (Saffron City)",
  secret_key_found: "Find the Secret Key in Pokémon Mansion (Cinnabar Island)",
};

export interface BuildingAccessResult {
  allowed: boolean;
  missingBadges: number;
  missingFlags: KantoStoryFlag[];
  reason: string;
}

export function checkBuildingAccess(
  building: WorldBuilding,
  badgesCount: number,
  storyFlags: KantoStoryFlag[]
): BuildingAccessResult {
  const missingBadges =
    building.requiredBadges && badgesCount < building.requiredBadges
      ? building.requiredBadges - badgesCount
      : 0;
  const missingFlags = (building.requiredStoryFlags || []).filter(
    (flag) => !storyFlags.includes(flag)
  );

  if (missingBadges === 0 && missingFlags.length === 0) {
    return { allowed: true, missingBadges: 0, missingFlags: [], reason: "" };
  }

  const parts: string[] = [];
  if (missingBadges > 0 && building.requiredBadges) {
    parts.push(`Earn ${building.requiredBadges} Gym Badges (${badgesCount}/${building.requiredBadges})`);
  }
  // Summarize missing non-gym story plots and the 7th gym specifically so the message stays readable
  const plotFlags = missingFlags.filter(
    (f) =>
      f === "blaine_defeated" ||
      f === "silph_scope_obtained" ||
      f === "pokemon_tower_cleared" ||
      f === "silph_co_liberated" ||
      f === "secret_key_found"
  );
  const displayFlags = plotFlags.length > 0 ? plotFlags : missingFlags;
  for (const flag of displayFlags) {
    parts.push(STORY_FLAG_REQUIREMENT_LABELS[flag] || flag.replace(/_/g, " "));
  }

  const prefix =
    building.blockedMessage || `The doors to ${building.label} are locked!`;
  const reason = `${prefix} Still needed: ${parts.join(" • ")}.`;
  return { allowed: false, missingBadges, missingFlags, reason };
}

export interface WorldSign {
  id: string;
  x: number;
  y: number;
  kind: "signpost" | "mailbox";
  text: string;
}

export interface WorldBush {
  x: number;
  y: number;
  kind: "bush" | "berry_bush" | "coral" | "kelp";
}

export interface DynamaxDen {
  id: string;
  x: number;
  y: number;
  bossDexId: number;
  bossName: string;
  bossLevel: number;
  stars: 3 | 4 | 5;
  rareBeam: boolean;
}

export interface DiveSpot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetZoneId: string;
  targetX: number;
  targetY: number;
  label: string;
  isSurface?: boolean;
}

export interface WorldTreasure {
  id: string;
  x: number;
  y: number;
  label: string;
  rewardMoney?: number;
  itemId?: string;
}

export interface WorldObstacle {
  id: string;
  x: number;
  y: number;
  kind: "cut_tree" | "strength_boulder" | "rock_smash" | "snorlax" | "waterfall";
  label: string;
  requiredHm?: HMType;
  requiredItem?: string;
}

export interface StaticEncounter {
  id: string;
  x: number;
  y: number;
  dexId: number;
  name: string;
  level: number;
  moves?: string[];
  canonSource?: CanonSource;
  requiredFlag?: KantoStoryFlag;
  requiredItem?: string;
  oneTime?: boolean;
  setsFlag?: KantoStoryFlag;
  dialogue: string;
}

export interface TrainerTeamMember {
  dexId: number;
  level: number;
  moves?: string[];
  heldItem?: string;
}

export type NpcAction =
  | { type: "heal" }
  | { type: "pc" }
  | { type: "link_cable" }
  | { type: "mart" }
  | { type: "gym"; gymIndex?: number; gymId?: string; setsFlag?: KantoStoryFlag; tmReward?: string }
  | { type: "boutique" }
  | { type: "daycare" }
  | { type: "champion" }
  | {
      type: "elite_four";
      memberIndex: number;
      name: string;
      team: TrainerTeamMember[];
      rematchTeam?: TrainerTeamMember[];
      prizeMoney: number;
      introText: string;
      defeatedText: string;
    }
  | {
      type: "trainer";
      team: TrainerTeamMember[];
      prizeMoney: number;
      defeatedText: string;
      facing?: "up" | "down" | "left" | "right";
      sightRange?: number;
      setsFlag?: KantoStoryFlag;
      givesItem?: string;
      requiredFlag?: KantoStoryFlag;
    }
  | {
      type: "story_event";
      title?: string;
      text: string;
      afterText?: string;
      requiredFlag?: KantoStoryFlag;
      requiredBadges?: number;
      requiredItem?: string;
      setsFlag?: KantoStoryFlag;
      givesItem?: string;
      givesHm?: HMType;
      givesPokemon?: { dexId: number; level: number; nickname?: string; moves?: string[] };
      tradeOffer?: { wantDexId: number; giveDexId: number; giveNickname: string; level: number };
      fossilRevive?: boolean;
      ferryDestinations?: { zoneId: string; label: string; requiredFlag?: KantoStoryFlag }[];
      healsParty?: boolean;
      tutorMoveId?: string;
    }
  | { type: "dialogue"; text: string };

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  spriteKey?: string;
  x: number;
  y: number;
  shirtColor: number;
  hairColor: number;
  hatColor?: number;
  action: NpcAction;
}

export interface WorldZone {
  id: string;
  name: string;
  subtitle: string;
  type: ZoneType;
  biome?: BiomeType;
  interiorKind?: InteriorKind;
  canonSource?: CanonSource;
  regionGroup?: "kanto_main" | "sevii_1_3" | "sevii_4_7" | "anime_manga" | "underwater";
  mapCoords?: { x: number; y: number };
  flyable?: boolean;
  isDarkCave?: boolean;
  sourceRef?: string;
  width: number;
  height: number;
  defaultSpawn: { x: number; y: number };
  groundColor: number;
  pathColor: number;
  skyColor: number;
  exits: ZoneExit[];
  buildings: WorldBuilding[];
  tallGrass: RectArea[];
  waterPonds: RectArea[];
  paths?: RectArea[];
  terrainZones?: TerrainZone[];
  landmarks?: WorldLandmark[];
  treeStyle?: TreeStyle;
  fences?: RectArea[];
  hedges?: RectArea[];
  windTurbines?: { x: number; y: number }[];
  signs?: WorldSign[];
  flowers?: { x: number; y: number; color: number }[];
  ledges?: RectArea[];
  trees: { x: number; y: number }[];
  rocks: { x: number; y: number }[];
  bushes?: WorldBush[];
  obstacles?: WorldObstacle[];
  staticEncounters?: StaticEncounter[];
  dynamaxDens?: DynamaxDen[];
  diveSpots?: DiveSpot[];
  treasures?: WorldTreasure[];
  roamingCount?: number;
  npcs: WorldNpc[];
  wildTable?: WildEncounterEntry[];
  surfTable?: WildEncounterEntry[];
  fishingTables?: {
    old_rod?: WildEncounterEntry[];
    good_rod?: WildEncounterEntry[];
    super_rod?: WildEncounterEntry[];
  };
  rockSmashTable?: WildEncounterEntry[];
}

export const REGION_PROFESSORS: Record<RegionId, string> = {
  kanto: "Professor Oak",
  johto: "Professor Elm",
  hoenn: "Professor Birch",
  sinnoh: "Professor Rowan",
  unova: "Professor Juniper",
  kalos: "Professor Sycamore",
  alola: "Professor Kukui",
  galar: "Professor Magnolia",
  paldea: "Director Clavell",
};

export interface RegionVillainInfo {
  teamName: string;
  bossName: string;
  bossSpriteKey: string;
  gruntSpriteKey: string;
  aceDexId: number;
  secondaryDexId: number;
  quote: string;
}

export const REGION_VILLAINS: Record<RegionId, RegionVillainInfo> = {
  kanto: {
    teamName: "Team Rocket",
    bossName: "Boss Giovanni",
    bossSpriteKey: "villain_kanto",
    gruntSpriteKey: "grunt_kanto",
    aceDexId: 112,
    secondaryDexId: 94,
    quote: "Team Rocket will control every rare Pokémon in Kanto!",
  },
  johto: {
    teamName: "Team Rocket Neo",
    bossName: "Executive Archer",
    bossSpriteKey: "villain_johto",
    gruntSpriteKey: "grunt_johto",
    aceDexId: 229,
    secondaryDexId: 248,
    quote: "We'll revive Team Rocket's golden era across Johto!",
  },
  hoenn: {
    teamName: "Team Magma",
    bossName: "Leader Maxie",
    bossSpriteKey: "villain_hoenn",
    gruntSpriteKey: "grunt_hoenn",
    aceDexId: 323,
    secondaryDexId: 319,
    quote: "Hoenn's landmass will expand with the power of Camerupt!",
  },
  sinnoh: {
    teamName: "Team Galactic",
    bossName: "Boss Cyrus",
    bossSpriteKey: "villain_sinnoh",
    gruntSpriteKey: "grunt_sinnoh",
    aceDexId: 461,
    secondaryDexId: 130,
    quote: "An emotionless new universe begins right here in Sinnoh.",
  },
  unova: {
    teamName: "Team Plasma",
    bossName: "Boss Ghetsis",
    bossSpriteKey: "villain_unova",
    gruntSpriteKey: "grunt_unova",
    aceDexId: 635,
    secondaryDexId: 609,
    quote: "Only Team Plasma is worthy of commanding Unova's dragons!",
  },
  kalos: {
    teamName: "Team Flare",
    bossName: "Boss Lysandre",
    bossSpriteKey: "villain_kalos",
    gruntSpriteKey: "grunt_kalos",
    aceDexId: 130,
    secondaryDexId: 658,
    quote: "Let us sculpt a truly beautiful Kalos through sheer fire!",
  },
  alola: {
    teamName: "Team Skull",
    bossName: "Boss Guzma",
    bossSpriteKey: "villain_alola",
    gruntSpriteKey: "grunt_alola",
    aceDexId: 768,
    secondaryDexId: 778,
    quote: "It's ya boy Guzma! Nobody messes with Team Skull in Alola!",
  },
  galar: {
    teamName: "Macro Cosmos",
    bossName: "Chairman Rose",
    bossSpriteKey: "villain_galar",
    gruntSpriteKey: "grunt_galar",
    aceDexId: 879,
    secondaryDexId: 884,
    quote: "The Darkest Day's Dynamax energy will secure Galar's future!",
  },
  paldea: {
    teamName: "Team Star",
    bossName: "Boss Penny",
    bossSpriteKey: "villain_paldea",
    gruntSpriteKey: "grunt_paldea",
    aceDexId: 700,
    secondaryDexId: 959,
    quote: "Team Star stands strong! Show me your Paldea spirit!",
  },
};

export interface RaidBossEntry {
  dexId: number;
  name: string;
  level: number;
}

export const REGION_RAID_BOSSES: Record<RegionId, RaidBossEntry[]> = {
  kanto: [
    { dexId: 94, name: "Gengar", level: 26 },
    { dexId: 130, name: "Gyarados", level: 36 },
    { dexId: 6, name: "Charizard", level: 48 },
  ],
  johto: [
    { dexId: 212, name: "Scizor", level: 28 },
    { dexId: 131, name: "Lapras", level: 36 },
    { dexId: 248, name: "Tyranitar", level: 50 },
  ],
  hoenn: [
    { dexId: 323, name: "Camerupt", level: 28 },
    { dexId: 319, name: "Sharpedo", level: 38 },
    { dexId: 376, name: "Metagross", level: 50 },
  ],
  sinnoh: [
    { dexId: 479, name: "Rotom", level: 28 },
    { dexId: 461, name: "Weavile", level: 38 },
    { dexId: 445, name: "Garchomp", level: 50 },
  ],
  unova: [
    { dexId: 609, name: "Chandelure", level: 28 },
    { dexId: 570, name: "Zorua", level: 36 },
    { dexId: 635, name: "Hydreigon", level: 52 },
  ],
  kalos: [
    { dexId: 700, name: "Sylveon", level: 28 },
    { dexId: 658, name: "Greninja", level: 38 },
    { dexId: 248, name: "Tyranitar", level: 50 },
  ],
  alola: [
    { dexId: 778, name: "Mimikyu", level: 28 },
    { dexId: 768, name: "Golisopod", level: 38 },
    { dexId: 149, name: "Dragonite", level: 50 },
  ],
  galar: [
    { dexId: 823, name: "Corviknight", level: 28 },
    { dexId: 879, name: "Copperajah", level: 38 },
    { dexId: 884, name: "Duraludon", level: 50 },
  ],
  paldea: [
    { dexId: 959, name: "Tinkaton", level: 28 },
    { dexId: 977, name: "Dondozo", level: 38 },
    { dexId: 998, name: "Baxcalibur", level: 52 },
  ],
};

const REGION_VILLAGES: Record<RegionId, { village: string; city: string }> = {
  kanto: { village: "Viridian City", city: "Pewter City" },
  johto: { village: "Cherrygrove City", city: "Violet City" },
  hoenn: { village: "Oldale Town", city: "Rustboro City" },
  sinnoh: { village: "Sandgem Town", city: "Oreburgh City" },
  unova: { village: "Accumula Town", city: "Striaton City" },
  kalos: { village: "Aquacorde Town", city: "Santalune City" },
  alola: { village: "Hau'oli City", city: "Melemele Trial Plaza" },
  galar: { village: "Wedgehurst", city: "Turffield" },
  paldea: { village: "Los Platos", city: "Cortondo" },
};

export function getRegionZones(region: RegionInfo): Record<string, WorldZone> {
  if (region.id === "kanto") {
    return getCompleteKantoZones();
  }
  const cached = regionZonesCache.get(region.id);
  if (cached) return cached;
  const villain = REGION_VILLAINS[region.id];
  const raidBosses = REGION_RAID_BOSSES[region.id];
  const grass = region.theme.grassColor;
  const sky = region.theme.skyColor;

  const townBundle = buildRegionalTownBundle(region);
  const starterTown = townBundle.starterTown;
  const forestVillage: WorldZone = {
    ...townBundle.forestVillage,
    wildTable: townBundle.forestVillage.wildTable ?? [
      { dexId: region.wildPool[1] || 19, minLevel: 8, maxLevel: 10, weight: 45 },
      { dexId: region.wildPool[2] || 25, minLevel: 9, maxLevel: 12, weight: 35 },
      { dexId: region.wildPool[3] || 92, minLevel: 10, maxLevel: 13, weight: 20 },
    ],
  };
  const gymCity = townBundle.gymCity;
  const village = forestVillage.name || REGION_VILLAGES[region.id].village;
  const city = gymCity.name || REGION_VILLAGES[region.id].city;

  const isSouthHeadingRoute1 = townBundle.route1Return?.exitDirection === "north";
  const route1Exits: ZoneExit[] = isSouthHeadingRoute1
    ? [
        {
          id: "back_to_town",
          label: `North → ${region.starterTown}`,
          rect: { x: 490, y: 0, w: 140, h: 42 },
          targetZoneId: "starter_town",
          targetX: townBundle.route1Return?.targetX ?? 560,
          targetY: townBundle.route1Return?.targetY ?? 660,
          direction: "north",
        },
        {
          id: "to_village",
          label: `South → ${village}`,
          rect: { x: 490, y: 718, w: 140, h: 42 },
          targetZoneId: "forest_village",
          targetX: 560,
          targetY: 95,
          direction: "south",
        },
      ]
    : [
        {
          id: "back_to_town",
          label: `South → ${region.starterTown}`,
          rect: { x: 490, y: 718, w: 140, h: 42 },
          targetZoneId: "starter_town",
          targetX: townBundle.route1Return?.targetX ?? 560,
          targetY: townBundle.route1Return?.targetY ?? 95,
          direction: "south",
        },
        {
          id: "to_village",
          label: `North → ${village}`,
          rect: { x: 490, y: 0, w: 140, h: 42 },
          targetZoneId: "forest_village",
          targetX: 560,
          targetY: 670,
          direction: "north",
        },
      ];

  const route1: WorldZone = {
    id: "route_1",
    name: region.routeName,
    subtitle: `Visible wild Pokémon patrol the bushes & tall grass!`,
    type: "route",
    biome: "forest",
    treeStyle: starterTown.treeStyle,
    width: 1120,
    height: 760,
    defaultSpawn: {
      x: townBundle.route1Return?.routeSpawnX ?? 560,
      y: townBundle.route1Return?.routeSpawnY ?? 650,
    },
    groundColor: grass,
    pathColor: 0xd6c79c,
    skyColor: sky,
    roamingCount: 6,
    exits: route1Exits,
    buildings: [],
    tallGrass: [
      { x: 150, y: 150, w: 260, h: 185 },
      { x: 700, y: 165, w: 260, h: 185 },
      { x: 170, y: 440, w: 230, h: 165 },
      { x: 700, y: 425, w: 240, h: 170 },
    ],
    waterPonds: [{ x: 840, y: 610, w: 180, h: 100 }],
    flowers: [
      { x: 340, y: 390, color: 0xf43f5e },
      { x: 365, y: 405, color: 0xfacc15 },
      { x: 760, y: 390, color: 0xf472b6 },
      { x: 785, y: 405, color: 0x38bdf8 },
    ],
    ledges: [{ x: 470, y: 520, w: 180, h: 16 }],
    bushes: [
      { x: 145, y: 145, kind: "berry_bush" },
      { x: 400, y: 240, kind: "bush" },
      { x: 245, y: 335, kind: "bush" },
      { x: 720, y: 160, kind: "berry_bush" },
      { x: 945, y: 270, kind: "bush" },
      { x: 185, y: 435, kind: "bush" },
      { x: 385, y: 580, kind: "berry_bush" },
      { x: 715, y: 425, kind: "bush" },
      { x: 920, y: 550, kind: "bush" },
    ],
    dynamaxDens: [
      {
        id: `${region.id}_den_route1`,
        x: 880,
        y: 120,
        bossDexId: raidBosses[0].dexId,
        bossName: raidBosses[0].name,
        bossLevel: raidBosses[0].level,
        stars: 3,
        rareBeam: false,
      },
    ],
    treasures: [
      {
        id: `${region.id}_route1_cache`,
        x: 135,
        y: 640,
        label: "Hidden Potion Pouch (₽400)",
        rewardMoney: 400,
      },
    ],
    wildTable: [
      { dexId: region.wildPool[0] || 16, minLevel: 3, maxLevel: 5, weight: 50 },
      { dexId: region.wildPool[1] || 19, minLevel: 4, maxLevel: 6, weight: 35 },
      { dexId: region.wildPool[2] || 25, minLevel: 5, maxLevel: 7, weight: 15 },
    ],
    trees: [
      { x: 70, y: 95 }, { x: 1050, y: 95 }, { x: 75, y: 380 }, { x: 1045, y: 380 },
      { x: 95, y: 665 }, { x: 440, y: 110 }, { x: 680, y: 110 },
    ],
    rocks: [],
    npcs: [
      {
        id: "youngster_joey",
        name: "Youngster Leo",
        role: "Route Trainer",
        spriteKey: "youngster",
        x: 470,
        y: 355,
        shirtColor: 0xfacc15,
        hairColor: 0x78350f,
        hatColor: 0x2563eb,
        action: {
          type: "trainer",
          team: [
            { dexId: region.wildPool[0] || 16, level: 4 },
            { dexId: region.wildPool[1] || 19, level: 5 },
          ],
          prizeMoney: 180,
          defeatedText: `Youngster Leo: "Whoa, you're strong! Watch out for ${villain.teamName} ahead in ${village}!"`,
          facing: "right",
          sightRange: 130,
        },
      },
      {
        id: `${region.id}_grunt_route`,
        name: `${villain.teamName} Grunt`,
        role: villain.teamName,
        spriteKey: villain.gruntSpriteKey,
        x: 640,
        y: 230,
        shirtColor: 0x1e293b,
        hairColor: 0x475569,
        action: {
          type: "trainer",
          team: [
            { dexId: region.wildPool[1] || 19, level: 6 },
            { dexId: region.wildPool[3] || 92, level: 7 },
          ],
          prizeMoney: 320,
          defeatedText: `${villain.teamName} Grunt: "Gah! Just wait until ${villain.bossName} hears about you!"`,
          facing: "left",
          sightRange: 110,
        },
      },
    ],
  };

  const cavern: WorldZone = {
    id: "cavern",
    name: `${region.name} Cavern`,
    subtitle: `Glowing crystals, rare subterranean Pokémon & a 4★ Dynamax Den.`,
    type: "cave",
    biome: "cave",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 110, y: 380 },
    groundColor: 0x334155,
    pathColor: 0x475569,
    skyColor: 0x0f172a,
    roamingCount: 5,
    exits: [
      {
        id: "back_to_village",
        label: `West → ${village}`,
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "forest_village",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "to_gym_city",
        label: `North → ${city}`,
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "gym_city",
        targetX: 560,
        targetY: 670,
        direction: "north",
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 240, y: 160, w: 225, h: 165 },
      { x: 640, y: 420, w: 225, h: 165 },
    ],
    waterPonds: [{ x: 740, y: 160, w: 180, h: 120 }],
    dynamaxDens: [
      {
        id: `${region.id}_den_cavern`,
        x: 295,
        y: 575,
        bossDexId: raidBosses[1].dexId,
        bossName: raidBosses[1].name,
        bossLevel: raidBosses[1].level,
        stars: 4,
        rareBeam: false,
      },
    ],
    treasures: [
      {
        id: `${region.id}_cavern_nugget`,
        x: 930,
        y: 540,
        label: "Glowing Crystal Shard (+₽1,200)",
        rewardMoney: 1200,
      },
    ],
    wildTable: [
      { dexId: region.wildPool[3] || 74, minLevel: 14, maxLevel: 18, weight: 45 },
      { dexId: region.wildPool[4] || 92, minLevel: 16, maxLevel: 21, weight: 35 },
      { dexId: 95, minLevel: 17, maxLevel: 22, weight: 20 },
    ],
    trees: [],
    rocks: [
      { x: 160, y: 120 }, { x: 960, y: 140 }, { x: 180, y: 620 }, { x: 940, y: 630 },
      { x: 420, y: 460 }, { x: 690, y: 330 }, { x: 380, y: 140 }, { x: 760, y: 640 },
    ],
    npcs: [
      {
        id: "hiker_npc",
        name: "Hiker Brockton",
        role: "Spelunker",
        spriteKey: "hiker",
        x: 520,
        y: 360,
        shirtColor: 0xb45309,
        hairColor: 0x1e293b,
        hatColor: 0x78350f,
        action: {
          type: "dialogue",
          text: `Hiker: "See that glowing Dynamax Den in the southwest corner? Interact with its crimson beam for a 4★ Raid Boss battle!"`,
        },
      },
    ],
  };

  const leaguePlateau: WorldZone = {
    id: "league_plateau",
    name: `${region.name} League`,
    subtitle: `Hall of Champions — Defeat ${region.championName} to unlock all 9 regions!`,
    type: "league",
    biome: "league",
    width: 960,
    height: 720,
    defaultSpawn: { x: 480, y: 620 },
    groundColor: 0x1e1b4b,
    pathColor: 0x6366f1,
    skyColor: 0x0f172a,
    exits: [
      {
        id: "back_to_city",
        label: `South → ${city}`,
        rect: { x: 410, y: 678, w: 140, h: 42 },
        targetZoneId: "gym_city",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [
      { x: 160, y: 180 }, { x: 800, y: 180 }, { x: 160, y: 480 }, { x: 800, y: 480 },
    ],
    npcs: [
      {
        id: "champion_npc",
        name: `Champion ${region.championName}`,
        role: `${region.name} Champion`,
        spriteKey: `champion_${region.id}`,
        x: 480,
        y: 190,
        shirtColor: 0x7c3aed,
        hairColor: 0xfef08a,
        hatColor: 0xfacc15,
        action: { type: "champion" },
      },
      {
        id: "league_nurse",
        name: "League Medic",
        role: "Healer",
        spriteKey: "league_medic",
        x: 320,
        y: 440,
        shirtColor: 0xf43f5e,
        hairColor: 0xf9a8d4,
        action: { type: "heal" },
      },
    ],
  };

  const findDoorExit = (
    preferredZones: WorldZone[],
    interiorId: string,
    fallbackZoneId: string,
    fallbackX: number,
    fallbackY: number
  ): { targetZoneId: string; targetX: number; targetY: number } => {
    for (const z of preferredZones) {
      const b = z.buildings.find((bldg) => bldg.targetZoneId === interiorId);
      if (b) {
        return {
          targetZoneId: z.id,
          targetX: Math.round(b.doorRect.x + b.doorRect.w / 2),
          targetY: Math.min(z.height - 65, Math.round(b.doorRect.y + b.doorRect.h + 24)),
        };
      }
    }
    return { targetZoneId: fallbackZoneId, targetX: fallbackX, targetY: fallbackY };
  };

  const pokecenterExit = findDoorExit([forestVillage, gymCity], "pokecenter_interior", "forest_village", 560, 360);
  const pokemartExit = findDoorExit([forestVillage, gymCity], "pokemart_interior", "forest_village", 560, 360);
  const gymExit = findDoorExit([gymCity], "gym_interior", "gym_city", 560, 360);
  const boutiqueExit = findDoorExit([starterTown, forestVillage], "boutique_interior", "starter_town", 420, 420);
  const daycareExit = findDoorExit([starterTown, forestVillage], "daycare_interior", "starter_town", 640, 420);

  // Cozy Interiors (exits aligned directly to each region's actual building doors!)
  const pokecenterInterior: WorldZone = {
    id: "pokecenter_interior",
    name: "Pokémon Center",
    subtitle: "Rest your team, access the PC Box, or connect via Link Cable.",
    type: "interior",
    interiorKind: "pokecenter",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0xf1f5f9,
    pathColor: 0xfecdd3,
    skyColor: 0x1e293b,
    exits: [
      {
        id: "exit_pokecenter",
        label: "Exit",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        ...pokecenterExit,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "nurse_joy",
        name: "Nurse Joy",
        role: "Healer",
        spriteKey: "nurse_joy",
        x: 400,
        y: 170,
        shirtColor: 0xf43f5e,
        hairColor: 0xf472b6,
        hatColor: 0xffffff,
        action: { type: "heal" },
      },
      {
        id: "pc_terminal",
        name: "PC Box",
        role: "Storage & Party",
        spriteKey: "pc_terminal",
        x: 610,
        y: 170,
        shirtColor: 0x0ea5e9,
        hairColor: 0x38bdf8,
        action: { type: "pc" },
      },
      {
        id: "link_cable",
        name: "Link Cable",
        role: "Y-Comm & PvP",
        spriteKey: "link_cable",
        x: 190,
        y: 170,
        shirtColor: 0x8b5cf6,
        hairColor: 0xc4b5fd,
        action: { type: "link_cable" },
      },
    ],
  };

  const pokemartInterior: WorldZone = {
    id: "pokemart_interior",
    name: "Poké Mart",
    subtitle: "Stock up on Poké Balls, Potions, and Linking Cords!",
    type: "interior",
    interiorKind: "pokemart",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0xe0f2fe,
    pathColor: 0xbae6fd,
    skyColor: 0x0f172a,
    exits: [
      {
        id: "exit_pokemart",
        label: "Exit",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        ...pokemartExit,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "mart_clerk",
        name: "Mart Clerk",
        role: "Shopkeeper",
        spriteKey: "mart_clerk",
        x: 260,
        y: 220,
        shirtColor: 0x0284c7,
        hairColor: 0x1e293b,
        hatColor: 0x38bdf8,
        action: { type: "mart" },
      },
    ],
  };

  const gymInterior: WorldZone = {
    id: "gym_interior",
    name: region.gymName,
    subtitle: `Challenge Leader ${region.gymLeader} for the ${region.gymBadge}!`,
    type: "interior",
    interiorKind: "gym",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0x451a03,
    pathColor: 0xd97706,
    skyColor: 0x1c1917,
    exits: [
      {
        id: "exit_gym",
        label: "Exit",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        ...gymExit,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "gym_leader_npc",
        name: `Leader ${region.gymLeader}`,
        role: "Gym Leader",
        spriteKey: `gym_leader_${region.id}`,
        x: 400,
        y: 165,
        shirtColor: 0xd97706,
        hairColor: 0x1e293b,
        action: { type: "gym" },
      },
    ],
  };

  const boutiqueInterior: WorldZone = {
    id: "boutique_interior",
    name: "Trainer Boutique",
    subtitle: "Customize your Trainer outfit & Pokémon accessories!",
    type: "interior",
    interiorKind: "boutique",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0xfdf2f8,
    pathColor: 0xfbcfe8,
    skyColor: 0x3b0764,
    exits: [
      {
        id: "exit_boutique",
        label: "Exit",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        ...boutiqueExit,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "stylist_npc",
        name: "Stylist Camille",
        role: "Wardrobe",
        spriteKey: "stylist",
        x: 400,
        y: 190,
        shirtColor: 0xdb2777,
        hairColor: 0xfde047,
        action: { type: "boutique" },
      },
    ],
  };

  const daycareInterior: WorldZone = {
    id: "daycare_interior",
    name: "Daycare & Arcade Plaza",
    subtitle: "Hatch Eggs, play Pixel Slots, Pokémon Pinball, Voltorb Flip & Contest!",
    type: "interior",
    interiorKind: "daycare",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0xfff7ed,
    pathColor: 0xfed7aa,
    skyColor: 0x431407,
    exits: [
      {
        id: "exit_daycare",
        label: "Exit",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        ...daycareExit,
        direction: "south",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "daycare_host",
        name: "Arcade & Daycare Host",
        role: "Breeding & Arcade",
        spriteKey: "daycare_couple",
        x: 400,
        y: 190,
        shirtColor: 0xea580c,
        hairColor: 0x78350f,
        action: { type: "daycare" },
      },
    ],
  };

  const seaRoute: WorldZone = {
    id: "sea_route",
    name: `${region.name} Azure Sea`,
    subtitle: "Surf across waves or press [D] on deep trenches to Dive underwater!",
    type: "sea",
    biome: "sea",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 140, y: 380 },
    groundColor: 0x0284c7,
    pathColor: 0x38bdf8,
    skyColor: 0x0c4a6e,
    roamingCount: 6,
    exits: [
      {
        id: "sea_to_city",
        label: `← ${city}`,
        rect: { x: 0, y: 310, w: 46, h: 140 },
        targetZoneId: "gym_city",
        targetX: 1030,
        targetY: 380,
        direction: "west",
      },
      {
        id: "sea_to_victory",
        label: "Victory Road →",
        rect: { x: 1074, y: 310, w: 46, h: 140 },
        targetZoneId: "victory_road",
        targetX: 90,
        targetY: 380,
        direction: "east",
        requiredBadges: 6,
        requiredHm: "Strength",
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 240, y: 170, w: 220, h: 120 },
      { x: 640, y: 420, w: 240, h: 140 },
    ],
    waterPonds: [{ x: 160, y: 110, w: 800, h: 540 }],
    diveSpots: [
      {
        id: `${region.id}_dive_west`,
        x: 310,
        y: 445,
        w: 96,
        h: 72,
        targetZoneId: "underwater_reef",
        targetX: 340,
        targetY: 380,
        label: "[Space / V] Dive Underwater",
      },
      {
        id: `${region.id}_dive_east`,
        x: 750,
        y: 190,
        w: 96,
        h: 72,
        targetZoneId: "underwater_reef",
        targetX: 780,
        targetY: 260,
        label: "[Space / V] Dive Underwater",
      },
    ],
    dynamaxDens: [
      {
        id: `${region.id}_den_sea`,
        x: 560,
        y: 155,
        bossDexId: 130,
        bossName: "Gyarados",
        bossLevel: 34,
        stars: 4,
        rareBeam: false,
      },
    ],
    trees: [],
    rocks: [
      { x: 455, y: 265 },
      { x: 760, y: 340 },
    ],
    wildTable: [
      { dexId: region.wildPool[2] || 72, minLevel: 22, maxLevel: 27, weight: 40 },
      { dexId: region.wildPool[3] || 120, minLevel: 24, maxLevel: 29, weight: 35 },
      { dexId: 131, minLevel: 25, maxLevel: 31, weight: 25 },
    ],
    surfTable: [
      { dexId: 72, minLevel: 22, maxLevel: 28, weight: 40 },
      { dexId: 120, minLevel: 24, maxLevel: 30, weight: 35 },
      { dexId: 170, minLevel: 25, maxLevel: 30, weight: 15 },
      { dexId: 131, minLevel: 26, maxLevel: 32, weight: 10 },
    ],
    npcs: [
      {
        id: "swimmer_marina",
        name: "Swimmer Marina",
        role: "Ocean Challenger",
        spriteKey: "swimmer",
        x: 560,
        y: 360,
        shirtColor: 0x06b6d4,
        hairColor: 0xfde047,
        action: {
          type: "trainer",
          team: [
            { dexId: 120, level: 24 },
            { dexId: 131, level: 26 },
          ],
          prizeMoney: 820,
          defeatedText: "Try pressing [Space] or [V] over the dark glowing Dive trenches to explore the Abyssal Reef below!",
          facing: "left",
          sightRange: 140,
        },
      },
    ],
  };

  const underwaterReef: WorldZone = {
    id: "underwater_reef",
    name: `${region.name} Abyssal Reef`,
    subtitle: "Beneath the waves — Discover coral reefs, sunken treasures & rare sea Pokémon!",
    type: "underwater",
    biome: "underwater",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 340, y: 380 },
    groundColor: 0x0f3b57,
    pathColor: 0x155e75,
    skyColor: 0x042f4b,
    roamingCount: 6,
    exits: [
      {
        id: "surface_to_sea_exit",
        label: "↑ Surface to Azure Sea",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sea_route",
        targetX: 358,
        targetY: 480,
        direction: "north",
      },
    ],
    diveSpots: [
      {
        id: `${region.id}_surface_west`,
        x: 290,
        y: 345,
        w: 96,
        h: 72,
        targetZoneId: "sea_route",
        targetX: 358,
        targetY: 480,
        label: "[Space / V] Surface",
        isSurface: true,
      },
      {
        id: `${region.id}_surface_east`,
        x: 730,
        y: 220,
        w: 96,
        h: 72,
        targetZoneId: "sea_route",
        targetX: 798,
        targetY: 225,
        label: "[Space / V] Surface",
        isSurface: true,
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 160, y: 150, w: 260, h: 160 },
      { x: 660, y: 410, w: 280, h: 170 },
    ],
    waterPonds: [],
    bushes: [
      { x: 175, y: 185, kind: "coral" },
      { x: 390, y: 270, kind: "kelp" },
      { x: 520, y: 540, kind: "coral" },
      { x: 690, y: 440, kind: "kelp" },
      { x: 905, y: 520, kind: "coral" },
      { x: 220, y: 570, kind: "kelp" },
      { x: 850, y: 170, kind: "coral" },
    ],
    treasures: [
      {
        id: `${region.id}_reef_pearl`,
        x: 930,
        y: 615,
        label: "Sunken Big Pearl (+₽2,000)",
        rewardMoney: 2000,
      },
      {
        id: `${region.id}_reef_cord`,
        x: 155,
        y: 630,
        label: "Abyssal Master Ball",
        itemId: "master-ball",
      },
    ],
    trees: [],
    rocks: [
      { x: 465, y: 165 },
      { x: 580, y: 380 },
      { x: 145, y: 420 },
      { x: 965, y: 320 },
    ],
    wildTable: [
      { dexId: 170, minLevel: 26, maxLevel: 31, weight: 30 },
      { dexId: 366, minLevel: 27, maxLevel: 32, weight: 25 },
      { dexId: 222, minLevel: 27, maxLevel: 33, weight: 20 },
      { dexId: 457, minLevel: 28, maxLevel: 34, weight: 12 },
      { dexId: 369, minLevel: 30, maxLevel: 36, weight: 8 },
      { dexId: region.id === "paldea" ? 977 : 691, minLevel: 32, maxLevel: 38, weight: 5 },
    ],
    npcs: [
      {
        id: "abyssal_diver",
        name: "Diver Mira",
        role: "Reef Explorer",
        spriteKey: "diver",
        x: 520,
        y: 280,
        shirtColor: 0x0ea5e9,
        hairColor: 0xfef08a,
        action: {
          type: "dialogue",
          text: `Diver Mira: "The ${region.name} Abyssal Reef hides rare Relicanth, Chinchou, and sunken treasure chests! Step into a light shaft and press [Space] or [V] anytime to surface."`,
        },
      },
    ],
  };

  const victoryRoad: WorldZone = {
    id: "victory_road",
    name: `${region.name} Victory Road`,
    subtitle: `Final mountain gauntlet — 5★ Rare Dynamax Den & ${villain.teamName} ${villain.bossName}!`,
    type: "mountain",
    biome: "mountain",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 100, y: 380 },
    groundColor: 0x334155,
    pathColor: 0x64748b,
    skyColor: 0x0f172a,
    roamingCount: 5,
    exits: [
      {
        id: "victory_to_sea",
        label: "← Azure Sea",
        rect: { x: 0, y: 310, w: 46, h: 140 },
        targetZoneId: "sea_route",
        targetX: 1020,
        targetY: 380,
        direction: "west",
      },
      {
        id: "victory_to_league",
        label: "Pokémon League →",
        rect: { x: 1074, y: 310, w: 46, h: 140 },
        targetZoneId: "league_plateau",
        targetX: 90,
        targetY: 380,
        direction: "east",
        requiredBadges: 8,
        requiredHm: "Waterfall",
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 240, y: 170, w: 225, h: 145 },
      { x: 640, y: 430, w: 240, h: 145 },
    ],
    waterPonds: [],
    ledges: [{ x: 480, y: 240, w: 160, h: 18 }],
    bushes: [
      { x: 230, y: 170, kind: "bush" },
      { x: 465, y: 300, kind: "berry_bush" },
      { x: 870, y: 440, kind: "bush" },
    ],
    dynamaxDens: [
      {
        id: `${region.id}_den_victory`,
        x: 560,
        y: 125,
        bossDexId: raidBosses[2].dexId,
        bossName: raidBosses[2].name,
        bossLevel: raidBosses[2].level,
        stars: 5,
        rareBeam: true,
      },
    ],
    trees: [],
    rocks: [
      { x: 350, y: 300 },
      { x: 520, y: 480 },
      { x: 820, y: 260 },
    ],
    wildTable: [
      { dexId: region.wildPool[4] || 67, minLevel: 38, maxLevel: 44, weight: 45 },
      { dexId: region.wildPool[5] || 93, minLevel: 40, maxLevel: 47, weight: 40 },
      { dexId: region.championAceDexId, minLevel: 44, maxLevel: 50, weight: 15 },
    ],
    npcs: [
      {
        id: `${region.id}_villain_boss`,
        name: villain.bossName,
        role: villain.teamName,
        spriteKey: villain.bossSpriteKey,
        x: 420,
        y: 380,
        shirtColor: 0x0f172a,
        hairColor: 0xdc2626,
        action: {
          type: "trainer",
          team: [
            { dexId: villain.secondaryDexId, level: 44 },
            { dexId: villain.aceDexId, level: 48 },
          ],
          prizeMoney: 3200,
          defeatedText: `${villain.bossName}: "${villain.quote} You've earned my respect—go face the League!"`,
          facing: "left",
          sightRange: 135,
        },
      },
      {
        id: "ace_vance",
        name: "Ace Trainer Vance",
        role: "Victory Road Elite",
        spriteKey: "ace_trainer",
        x: 720,
        y: 360,
        shirtColor: 0x7c3aed,
        hairColor: 0x0f172a,
        action: {
          type: "trainer",
          team: [
            { dexId: region.wildPool[4] || 67, level: 42 },
            { dexId: region.wildPool[5] || 93, level: 45 },
            { dexId: region.championAceDexId, level: 48 },
          ],
          prizeMoney: 1800,
          defeatedText: "You're ready for the Elite Four and Champion. Good luck!",
          facing: "left",
          sightRange: 150,
        },
      },
    ],
  };

  const baseZones: Record<string, WorldZone> = {
    starter_town: starterTown,
    route_1: route1,
    forest_village: forestVillage,
    cavern,
    gym_city: gymCity,
    sea_route: seaRoute,
    underwater_reef: underwaterReef,
    victory_road: victoryRoad,
    league_plateau: leaguePlateau,
    pokecenter_interior: pokecenterInterior,
    pokemart_interior: pokemartInterior,
    gym_interior: gymInterior,
    boutique_interior: boutiqueInterior,
    daycare_interior: daycareInterior,
    ...townBundle.interiors,
  };
  const expanded = expandOpenWorldZones(baseZones);
  regionZonesCache.set(region.id, expanded);
  return expanded;
}

export function rollEncounterFromTable(table: WildEncounterEntry[]): { dexId: number; level: number } {
  const totalWeight = table.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) {
      const level =
        entry.minLevel + Math.floor(Math.random() * Math.max(1, entry.maxLevel - entry.minLevel + 1));
      return { dexId: entry.dexId, level };
    }
  }
  const last = table[table.length - 1];
  return { dexId: last.dexId, level: last.minLevel };
}

export function rollEncounterByMethod(
  zone: WorldZone,
  region: RegionInfo,
  method: EncounterMethod = "walk"
): { dexId: number; level: number } | null {
  if (method === "old_rod" && zone.fishingTables?.old_rod?.length) {
    return rollEncounterFromTable(zone.fishingTables.old_rod);
  }
  if (method === "good_rod" && zone.fishingTables?.good_rod?.length) {
    return rollEncounterFromTable(zone.fishingTables.good_rod);
  }
  if (method === "super_rod" && zone.fishingTables?.super_rod?.length) {
    return rollEncounterFromTable(zone.fishingTables.super_rod);
  }
  if (method === "rock_smash" && zone.rockSmashTable?.length) {
    return rollEncounterFromTable(zone.rockSmashTable);
  }
  if (method === "surf" && zone.surfTable?.length) {
    return rollEncounterFromTable(zone.surfTable);
  }
  if (zone.wildTable?.length) {
    return rollEncounterFromTable(zone.wildTable);
  }
  if (method === "old_rod" || method === "good_rod" || method === "super_rod") {
    return null;
  }
  const dexId = region.wildPool[Math.floor(Math.random() * region.wildPool.length)] || 25;
  const level = zone.type === "cave" ? 12 + Math.floor(Math.random() * 5) : 4 + Math.floor(Math.random() * 4);
  return { dexId, level };
}

export function rollWildEncounter(
  zone: WorldZone,
  region: RegionInfo,
  isSurfing = false
): { dexId: number; level: number } {
  const result = rollEncounterByMethod(zone, region, isSurfing ? "surf" : "walk");
  if (result) return result;
  const dexId = region.wildPool[Math.floor(Math.random() * region.wildPool.length)] || 25;
  const level = zone.type === "cave" ? 12 + Math.floor(Math.random() * 5) : 4 + Math.floor(Math.random() * 4);
  return { dexId, level };
}
