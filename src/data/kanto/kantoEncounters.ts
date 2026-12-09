import { WildEncounterEntry } from "@/data/worldMaps";

export interface ZoneEncounterBundle {
  walk?: WildEncounterEntry[];
  surf?: WildEncounterEntry[];
  old_rod?: WildEncounterEntry[];
  good_rod?: WildEncounterEntry[];
  super_rod?: WildEncounterEntry[];
  rock_smash?: WildEncounterEntry[];
  sourceRef: string;
}

// Reusable FRLG fishing tables (Bulbapedia verified)
export const FRLG_OLD_ROD_COMMON: WildEncounterEntry[] = [
  { dexId: 129, minLevel: 5, maxLevel: 5, weight: 100 }, // Magikarp
];

export const FRLG_GOOD_ROD_FRESHWATER: WildEncounterEntry[] = [
  { dexId: 60, minLevel: 5, maxLevel: 15, weight: 60 }, // Poliwag
  { dexId: 118, minLevel: 5, maxLevel: 15, weight: 20 }, // Goldeen
  { dexId: 129, minLevel: 5, maxLevel: 15, weight: 20 }, // Magikarp
];

export const FRLG_GOOD_ROD_OCEAN: WildEncounterEntry[] = [
  { dexId: 116, minLevel: 5, maxLevel: 15, weight: 40 }, // Horsea
  { dexId: 98, minLevel: 5, maxLevel: 15, weight: 40 }, // Krabby
  { dexId: 129, minLevel: 5, maxLevel: 15, weight: 20 }, // Magikarp
];

export const FRLG_SUPER_ROD_OCEAN: WildEncounterEntry[] = [
  { dexId: 117, minLevel: 25, maxLevel: 35, weight: 25 }, // Seadra
  { dexId: 99, minLevel: 25, maxLevel: 35, weight: 25 }, // Kingler
  { dexId: 90, minLevel: 15, maxLevel: 25, weight: 20 }, // Shellder (FR)
  { dexId: 120, minLevel: 15, maxLevel: 25, weight: 20 }, // Staryu (LG)
  { dexId: 130, minLevel: 20, maxLevel: 30, weight: 10 }, // Gyarados
];

export const FRLG_SUPER_ROD_FRESHWATER: WildEncounterEntry[] = [
  { dexId: 61, minLevel: 20, maxLevel: 30, weight: 35 }, // Poliwhirl
  { dexId: 119, minLevel: 20, maxLevel: 30, weight: 25 }, // Seaking
  { dexId: 54, minLevel: 20, maxLevel: 30, weight: 15 }, // Psyduck (FR)
  { dexId: 79, minLevel: 20, maxLevel: 30, weight: 15 }, // Slowpoke (LG)
  { dexId: 130, minLevel: 20, maxLevel: 30, weight: 10 }, // Gyarados
];

export const FRLG_ROCK_SMASH_TABLE: WildEncounterEntry[] = [
  { dexId: 74, minLevel: 15, maxLevel: 30, weight: 65 }, // Geodude
  { dexId: 75, minLevel: 25, maxLevel: 35, weight: 25 }, // Graveler
  { dexId: 95, minLevel: 25, maxLevel: 35, weight: 10 }, // Onix
];

// Combined FireRed + LeafGreen Canonical Encounter Tables (Bulbapedia)
export const KANTO_ENCOUNTERS: Record<string, ZoneEncounterBundle> = {
  // === ROUTES 1–25 ===
  route_1: {
    walk: [
      { dexId: 16, minLevel: 2, maxLevel: 5, weight: 50 }, // Pidgey
      { dexId: 19, minLevel: 2, maxLevel: 4, weight: 50 }, // Rattata
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_1",
  },
  route_2: {
    walk: [
      { dexId: 16, minLevel: 2, maxLevel: 5, weight: 45 }, // Pidgey
      { dexId: 19, minLevel: 2, maxLevel: 5, weight: 45 }, // Rattata
      { dexId: 10, minLevel: 4, maxLevel: 5, weight: 5 }, // Caterpie
      { dexId: 13, minLevel: 4, maxLevel: 5, weight: 5 }, // Weedle
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_2",
  },
  viridian_forest: {
    walk: [
      { dexId: 10, minLevel: 3, maxLevel: 5, weight: 30 }, // Caterpie
      { dexId: 13, minLevel: 3, maxLevel: 5, weight: 30 }, // Weedle
      { dexId: 11, minLevel: 4, maxLevel: 6, weight: 17 }, // Metapod
      { dexId: 14, minLevel: 4, maxLevel: 6, weight: 18 }, // Kakuna
      { dexId: 25, minLevel: 3, maxLevel: 5, weight: 5 }, // Pikachu
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Viridian_Forest",
  },
  route_3: {
    walk: [
      { dexId: 21, minLevel: 6, maxLevel: 8, weight: 35 }, // Spearow
      { dexId: 16, minLevel: 6, maxLevel: 7, weight: 30 }, // Pidgey
      { dexId: 39, minLevel: 3, maxLevel: 7, weight: 10 }, // Jigglypuff
      { dexId: 29, minLevel: 6, maxLevel: 7, weight: 10 }, // Nidoran F
      { dexId: 32, minLevel: 6, maxLevel: 7, weight: 10 }, // Nidoran M
      { dexId: 56, minLevel: 7, maxLevel: 7, weight: 5 }, // Mankey
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_3",
  },
  mt_moon_1f: {
    walk: [
      { dexId: 41, minLevel: 7, maxLevel: 10, weight: 69 }, // Zubat
      { dexId: 74, minLevel: 7, maxLevel: 9, weight: 25 }, // Geodude
      { dexId: 46, minLevel: 8, maxLevel: 8, weight: 5 }, // Paras
      { dexId: 35, minLevel: 8, maxLevel: 8, weight: 1 }, // Clefairy
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Mt._Moon",
  },
  mt_moon_b1f: {
    walk: [
      { dexId: 46, minLevel: 5, maxLevel: 10, weight: 100 }, // Paras (canonical FRLG B1F!)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Mt._Moon",
  },
  mt_moon_b2f: {
    walk: [
      { dexId: 41, minLevel: 9, maxLevel: 11, weight: 49 }, // Zubat
      { dexId: 74, minLevel: 9, maxLevel: 10, weight: 30 }, // Geodude
      { dexId: 46, minLevel: 10, maxLevel: 12, weight: 15 }, // Paras
      { dexId: 35, minLevel: 10, maxLevel: 12, weight: 6 }, // Clefairy
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Mt._Moon",
  },
  route_4: {
    walk: [
      { dexId: 19, minLevel: 8, maxLevel: 12, weight: 35 }, // Rattata
      { dexId: 21, minLevel: 8, maxLevel: 12, weight: 35 }, // Spearow
      { dexId: 23, minLevel: 6, maxLevel: 12, weight: 15 }, // Ekans (FR)
      { dexId: 27, minLevel: 6, maxLevel: 12, weight: 15 }, // Sandshrew (LG)
    ],
    surf: [{ dexId: 72, minLevel: 5, maxLevel: 40, weight: 100 }],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_4",
  },
  route_24: {
    walk: [
      { dexId: 43, minLevel: 12, maxLevel: 14, weight: 20 }, // Oddish (FR)
      { dexId: 69, minLevel: 12, maxLevel: 14, weight: 20 }, // Bellsprout (LG)
      { dexId: 16, minLevel: 11, maxLevel: 13, weight: 15 }, // Pidgey
      { dexId: 63, minLevel: 8, maxLevel: 12, weight: 15 }, // Abra
      { dexId: 10, minLevel: 7, maxLevel: 7, weight: 15 }, // Caterpie
      { dexId: 13, minLevel: 7, maxLevel: 7, weight: 15 }, // Weedle
    ],
    surf: [
      { dexId: 54, minLevel: 20, maxLevel: 40, weight: 50 }, // Psyduck (FR)
      { dexId: 79, minLevel: 20, maxLevel: 40, weight: 50 }, // Slowpoke (LG)
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: FRLG_SUPER_ROD_FRESHWATER,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_24",
  },
  route_25: {
    walk: [
      { dexId: 43, minLevel: 12, maxLevel: 14, weight: 20 }, // Oddish (FR)
      { dexId: 69, minLevel: 12, maxLevel: 14, weight: 20 }, // Bellsprout (LG)
      { dexId: 16, minLevel: 11, maxLevel: 13, weight: 15 }, // Pidgey
      { dexId: 63, minLevel: 9, maxLevel: 12, weight: 15 }, // Abra
      { dexId: 10, minLevel: 8, maxLevel: 8, weight: 15 }, // Caterpie
      { dexId: 13, minLevel: 8, maxLevel: 8, weight: 15 }, // Weedle
    ],
    surf: [
      { dexId: 54, minLevel: 20, maxLevel: 40, weight: 50 },
      { dexId: 79, minLevel: 20, maxLevel: 40, weight: 50 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: FRLG_SUPER_ROD_FRESHWATER,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_25",
  },
  route_5: {
    walk: [
      { dexId: 16, minLevel: 13, maxLevel: 16, weight: 35 }, // Pidgey
      { dexId: 52, minLevel: 10, maxLevel: 16, weight: 25 }, // Meowth
      { dexId: 43, minLevel: 13, maxLevel: 16, weight: 20 }, // Oddish (FR)
      { dexId: 69, minLevel: 13, maxLevel: 16, weight: 20 }, // Bellsprout (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_5",
  },
  route_6: {
    walk: [
      { dexId: 16, minLevel: 13, maxLevel: 16, weight: 35 },
      { dexId: 52, minLevel: 10, maxLevel: 16, weight: 25 },
      { dexId: 43, minLevel: 13, maxLevel: 16, weight: 20 },
      { dexId: 69, minLevel: 13, maxLevel: 16, weight: 20 },
    ],
    surf: [
      { dexId: 54, minLevel: 20, maxLevel: 40, weight: 50 },
      { dexId: 79, minLevel: 20, maxLevel: 40, weight: 50 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: FRLG_SUPER_ROD_FRESHWATER,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_6",
  },
  route_11: {
    walk: [
      { dexId: 21, minLevel: 13, maxLevel: 17, weight: 35 }, // Spearow
      { dexId: 96, minLevel: 11, maxLevel: 15, weight: 25 }, // Drowzee
      { dexId: 23, minLevel: 12, maxLevel: 15, weight: 20 }, // Ekans (FR)
      { dexId: 27, minLevel: 12, maxLevel: 15, weight: 20 }, // Sandshrew (LG)
    ],
    surf: [{ dexId: 72, minLevel: 5, maxLevel: 40, weight: 100 }],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_11",
  },
  digletts_cave: {
    walk: [
      { dexId: 50, minLevel: 15, maxLevel: 22, weight: 95 }, // Diglett
      { dexId: 51, minLevel: 29, maxLevel: 31, weight: 5 }, // Dugtrio
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Diglett%27s_Cave",
  },
  route_9: {
    walk: [
      { dexId: 19, minLevel: 14, maxLevel: 17, weight: 35 },
      { dexId: 21, minLevel: 13, maxLevel: 17, weight: 35 },
      { dexId: 23, minLevel: 11, maxLevel: 17, weight: 15 }, // Ekans (FR)
      { dexId: 27, minLevel: 11, maxLevel: 17, weight: 15 }, // Sandshrew (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9",
  },
  route_10: {
    walk: [
      { dexId: 100, minLevel: 14, maxLevel: 17, weight: 40 }, // Voltorb
      { dexId: 21, minLevel: 13, maxLevel: 17, weight: 30 }, // Spearow
      { dexId: 23, minLevel: 11, maxLevel: 17, weight: 15 }, // Ekans (FR)
      { dexId: 27, minLevel: 11, maxLevel: 17, weight: 15 }, // Sandshrew (LG)
    ],
    surf: [{ dexId: 72, minLevel: 5, maxLevel: 40, weight: 100 }],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_10",
  },
  rock_tunnel_1f: {
    walk: [
      { dexId: 41, minLevel: 15, maxLevel: 16, weight: 30 }, // Zubat
      { dexId: 74, minLevel: 15, maxLevel: 17, weight: 35 }, // Geodude
      { dexId: 66, minLevel: 16, maxLevel: 17, weight: 15 }, // Machop
      { dexId: 56, minLevel: 16, maxLevel: 17, weight: 15 }, // Mankey
      { dexId: 95, minLevel: 13, maxLevel: 15, weight: 5 }, // Onix
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Rock_Tunnel",
  },
  rock_tunnel_b1f: {
    walk: [
      { dexId: 41, minLevel: 15, maxLevel: 16, weight: 30 },
      { dexId: 74, minLevel: 16, maxLevel: 17, weight: 35 },
      { dexId: 66, minLevel: 16, maxLevel: 17, weight: 15 },
      { dexId: 56, minLevel: 16, maxLevel: 17, weight: 10 },
      { dexId: 95, minLevel: 15, maxLevel: 17, weight: 10 },
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Rock_Tunnel",
  },
  pokemon_tower_3f: {
    walk: [
      { dexId: 92, minLevel: 13, maxLevel: 19, weight: 90 }, // Gastly
      { dexId: 104, minLevel: 15, maxLevel: 17, weight: 9 }, // Cubone
      { dexId: 93, minLevel: 20, maxLevel: 20, weight: 1 }, // Haunter
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Tower",
  },
  pokemon_tower_5f: {
    walk: [
      { dexId: 92, minLevel: 14, maxLevel: 19, weight: 86 },
      { dexId: 104, minLevel: 17, maxLevel: 19, weight: 9 },
      { dexId: 93, minLevel: 21, maxLevel: 23, weight: 5 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Tower",
  },
  pokemon_tower_7f: {
    walk: [
      { dexId: 92, minLevel: 15, maxLevel: 19, weight: 75 },
      { dexId: 104, minLevel: 17, maxLevel: 19, weight: 10 },
      { dexId: 93, minLevel: 23, maxLevel: 25, weight: 15 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Tower",
  },
  route_8: {
    walk: [
      { dexId: 16, minLevel: 18, maxLevel: 20, weight: 25 }, // Pidgey
      { dexId: 52, minLevel: 18, maxLevel: 20, weight: 25 }, // Meowth
      { dexId: 58, minLevel: 15, maxLevel: 18, weight: 15 }, // Growlithe (FR)
      { dexId: 37, minLevel: 15, maxLevel: 18, weight: 15 }, // Vulpix (LG)
      { dexId: 23, minLevel: 17, maxLevel: 19, weight: 10 }, // Ekans (FR)
      { dexId: 27, minLevel: 17, maxLevel: 19, weight: 10 }, // Sandshrew (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_8",
  },
  route_7: {
    walk: [
      { dexId: 16, minLevel: 19, maxLevel: 22, weight: 20 },
      { dexId: 52, minLevel: 17, maxLevel: 20, weight: 25 },
      { dexId: 43, minLevel: 19, maxLevel: 22, weight: 15 }, // Oddish (FR)
      { dexId: 69, minLevel: 19, maxLevel: 22, weight: 15 }, // Bellsprout (LG)
      { dexId: 58, minLevel: 18, maxLevel: 20, weight: 13 }, // Growlithe (FR)
      { dexId: 37, minLevel: 18, maxLevel: 20, weight: 12 }, // Vulpix (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_7",
  },
  route_16: {
    walk: [
      { dexId: 21, minLevel: 20, maxLevel: 22, weight: 30 }, // Spearow
      { dexId: 84, minLevel: 18, maxLevel: 22, weight: 35 }, // Doduo
      { dexId: 19, minLevel: 18, maxLevel: 22, weight: 30 }, // Rattata
      { dexId: 20, minLevel: 23, maxLevel: 25, weight: 5 }, // Raticate
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_16",
  },
  route_17: {
    walk: [
      { dexId: 84, minLevel: 24, maxLevel: 28, weight: 35 }, // Doduo
      { dexId: 21, minLevel: 20, maxLevel: 22, weight: 30 }, // Spearow
      { dexId: 22, minLevel: 25, maxLevel: 27, weight: 10 }, // Fearow
      { dexId: 20, minLevel: 25, maxLevel: 29, weight: 25 }, // Raticate
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_17",
  },
  route_18: {
    walk: [
      { dexId: 84, minLevel: 24, maxLevel: 28, weight: 35 },
      { dexId: 21, minLevel: 20, maxLevel: 22, weight: 30 },
      { dexId: 22, minLevel: 25, maxLevel: 29, weight: 15 },
      { dexId: 20, minLevel: 25, maxLevel: 29, weight: 20 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_18",
  },
  route_12: {
    walk: [
      { dexId: 16, minLevel: 23, maxLevel: 27, weight: 30 },
      { dexId: 43, minLevel: 22, maxLevel: 26, weight: 15 },
      { dexId: 44, minLevel: 28, maxLevel: 30, weight: 5 },
      { dexId: 69, minLevel: 22, maxLevel: 26, weight: 15 },
      { dexId: 70, minLevel: 28, maxLevel: 30, weight: 5 },
      { dexId: 48, minLevel: 24, maxLevel: 26, weight: 30 }, // Venonat
    ],
    surf: [{ dexId: 72, minLevel: 5, maxLevel: 40, weight: 100 }],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_12",
  },
  route_13: {
    walk: [
      { dexId: 16, minLevel: 25, maxLevel: 27, weight: 20 },
      { dexId: 17, minLevel: 29, maxLevel: 29, weight: 5 },
      { dexId: 43, minLevel: 22, maxLevel: 26, weight: 15 },
      { dexId: 69, minLevel: 22, maxLevel: 26, weight: 15 },
      { dexId: 48, minLevel: 24, maxLevel: 26, weight: 30 },
      { dexId: 132, minLevel: 25, maxLevel: 25, weight: 15 }, // Ditto
    ],
    surf: [{ dexId: 72, minLevel: 5, maxLevel: 40, weight: 100 }],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_13",
  },
  route_14: {
    walk: [
      { dexId: 16, minLevel: 27, maxLevel: 27, weight: 10 },
      { dexId: 17, minLevel: 29, maxLevel: 29, weight: 10 },
      { dexId: 44, minLevel: 30, maxLevel: 30, weight: 15 },
      { dexId: 70, minLevel: 30, maxLevel: 30, weight: 15 },
      { dexId: 48, minLevel: 24, maxLevel: 26, weight: 30 },
      { dexId: 132, minLevel: 23, maxLevel: 23, weight: 20 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_14",
  },
  route_15: {
    walk: [
      { dexId: 17, minLevel: 29, maxLevel: 29, weight: 15 },
      { dexId: 44, minLevel: 30, maxLevel: 30, weight: 15 },
      { dexId: 70, minLevel: 30, maxLevel: 30, weight: 15 },
      { dexId: 48, minLevel: 24, maxLevel: 26, weight: 35 },
      { dexId: 132, minLevel: 25, maxLevel: 25, weight: 20 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_15",
  },
  safari_zone_center: {
    walk: [
      { dexId: 29, minLevel: 22, maxLevel: 22, weight: 15 }, // Nidoran F
      { dexId: 32, minLevel: 22, maxLevel: 22, weight: 15 }, // Nidoran M
      { dexId: 30, minLevel: 31, maxLevel: 31, weight: 10 }, // Nidorina
      { dexId: 33, minLevel: 31, maxLevel: 31, weight: 10 }, // Nidorino
      { dexId: 102, minLevel: 24, maxLevel: 25, weight: 20 }, // Exeggcute
      { dexId: 111, minLevel: 25, maxLevel: 25, weight: 15 }, // Rhyhorn
      { dexId: 48, minLevel: 22, maxLevel: 22, weight: 10 }, // Venonat
      { dexId: 113, minLevel: 23, maxLevel: 23, weight: 5 }, // Chansey
    ],
    surf: [
      { dexId: 54, minLevel: 20, maxLevel: 30, weight: 50 },
      { dexId: 79, minLevel: 20, maxLevel: 30, weight: 50 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: [
      { dexId: 147, minLevel: 15, maxLevel: 25, weight: 40 }, // Dratini
      { dexId: 148, minLevel: 25, maxLevel: 35, weight: 10 }, // Dragonair
      { dexId: 119, minLevel: 20, maxLevel: 30, weight: 50 }, // Seaking
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Safari_Zone",
  },
  safari_zone_east: {
    walk: [
      { dexId: 102, minLevel: 23, maxLevel: 25, weight: 20 },
      { dexId: 84, minLevel: 26, maxLevel: 26, weight: 20 },
      { dexId: 46, minLevel: 22, maxLevel: 22, weight: 15 },
      { dexId: 47, minLevel: 25, maxLevel: 25, weight: 10 },
      { dexId: 115, minLevel: 25, maxLevel: 25, weight: 10 }, // Kangaskhan
      { dexId: 123, minLevel: 23, maxLevel: 28, weight: 13 }, // Scyther (FR)
      { dexId: 127, minLevel: 23, maxLevel: 28, weight: 12 }, // Pinsir (LG)
    ],
    super_rod: [
      { dexId: 147, minLevel: 15, maxLevel: 25, weight: 45 },
      { dexId: 148, minLevel: 25, maxLevel: 35, weight: 15 },
      { dexId: 61, minLevel: 20, maxLevel: 30, weight: 40 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Safari_Zone",
  },
  safari_zone_north: {
    walk: [
      { dexId: 111, minLevel: 26, maxLevel: 26, weight: 20 },
      { dexId: 102, minLevel: 25, maxLevel: 27, weight: 20 },
      { dexId: 49, minLevel: 32, maxLevel: 32, weight: 15 }, // Venomoth
      { dexId: 128, minLevel: 28, maxLevel: 28, weight: 15 }, // Tauros
      { dexId: 113, minLevel: 26, maxLevel: 26, weight: 10 }, // Chansey
      { dexId: 123, minLevel: 28, maxLevel: 28, weight: 10 }, // Scyther
      { dexId: 127, minLevel: 28, maxLevel: 28, weight: 10 }, // Pinsir
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Safari_Zone",
  },
  safari_zone_west: {
    walk: [
      { dexId: 102, minLevel: 25, maxLevel: 27, weight: 20 },
      { dexId: 84, minLevel: 26, maxLevel: 26, weight: 20 },
      { dexId: 49, minLevel: 31, maxLevel: 31, weight: 15 },
      { dexId: 128, minLevel: 25, maxLevel: 25, weight: 20 }, // Tauros
      { dexId: 115, minLevel: 28, maxLevel: 28, weight: 15 }, // Kangaskhan
      { dexId: 30, minLevel: 33, maxLevel: 33, weight: 5 },
      { dexId: 33, minLevel: 33, maxLevel: 33, weight: 5 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Safari_Zone",
  },
  power_plant: {
    walk: [
      { dexId: 100, minLevel: 22, maxLevel: 25, weight: 30 }, // Voltorb
      { dexId: 81, minLevel: 22, maxLevel: 25, weight: 30 }, // Magnemite
      { dexId: 25, minLevel: 22, maxLevel: 26, weight: 20 }, // Pikachu
      { dexId: 82, minLevel: 31, maxLevel: 34, weight: 10 }, // Magneton
      { dexId: 125, minLevel: 32, maxLevel: 35, weight: 10 }, // Electabuzz (FR)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Power_Plant",
  },
  route_19: {
    surf: [
      { dexId: 72, minLevel: 5, maxLevel: 40, weight: 85 }, // Tentacool
      { dexId: 73, minLevel: 30, maxLevel: 40, weight: 15 }, // Tentacruel
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_19",
  },
  route_20: {
    surf: [
      { dexId: 72, minLevel: 5, maxLevel: 40, weight: 85 },
      { dexId: 73, minLevel: 30, maxLevel: 40, weight: 15 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_20",
  },
  seafoam_islands_1f: {
    walk: [
      { dexId: 86, minLevel: 28, maxLevel: 34, weight: 35 }, // Seel
      { dexId: 54, minLevel: 26, maxLevel: 32, weight: 25 }, // Psyduck (FR)
      { dexId: 79, minLevel: 26, maxLevel: 32, weight: 25 }, // Slowpoke (LG)
      { dexId: 41, minLevel: 22, maxLevel: 26, weight: 15 }, // Zubat
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Seafoam_Islands",
  },
  seafoam_islands_b2f: {
    walk: [
      { dexId: 86, minLevel: 30, maxLevel: 34, weight: 35 },
      { dexId: 42, minLevel: 28, maxLevel: 32, weight: 20 }, // Golbat
      { dexId: 55, minLevel: 32, maxLevel: 34, weight: 15 }, // Golduck
      { dexId: 80, minLevel: 32, maxLevel: 34, weight: 15 }, // Slowbro
      { dexId: 87, minLevel: 34, maxLevel: 36, weight: 15 }, // Dewgong
    ],
    surf: [
      { dexId: 86, minLevel: 25, maxLevel: 35, weight: 60 },
      { dexId: 87, minLevel: 30, maxLevel: 40, weight: 20 },
      { dexId: 72, minLevel: 25, maxLevel: 35, weight: 20 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Seafoam_Islands",
  },
  seafoam_islands_b4f: {
    walk: [
      { dexId: 86, minLevel: 30, maxLevel: 34, weight: 30 },
      { dexId: 87, minLevel: 34, maxLevel: 36, weight: 20 },
      { dexId: 55, minLevel: 32, maxLevel: 36, weight: 15 },
      { dexId: 80, minLevel: 32, maxLevel: 36, weight: 15 },
      { dexId: 124, minLevel: 34, maxLevel: 36, weight: 10 }, // Jynx
      { dexId: 42, minLevel: 30, maxLevel: 32, weight: 10 },
    ],
    surf: [
      { dexId: 86, minLevel: 30, maxLevel: 38, weight: 50 },
      { dexId: 87, minLevel: 35, maxLevel: 40, weight: 30 },
      { dexId: 131, minLevel: 32, maxLevel: 38, weight: 20 }, // Lapras rare swim
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Seafoam_Islands",
  },
  pokemon_mansion_1f: {
    walk: [
      { dexId: 58, minLevel: 30, maxLevel: 34, weight: 20 }, // Growlithe (FR)
      { dexId: 37, minLevel: 30, maxLevel: 34, weight: 20 }, // Vulpix (LG)
      { dexId: 109, minLevel: 28, maxLevel: 32, weight: 20 }, // Koffing
      { dexId: 88, minLevel: 28, maxLevel: 32, weight: 20 }, // Grimer
      { dexId: 20, minLevel: 32, maxLevel: 34, weight: 20 }, // Raticate
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Mansion_(Kanto)",
  },
  pokemon_mansion_2f: {
    walk: [
      { dexId: 58, minLevel: 32, maxLevel: 36, weight: 18 },
      { dexId: 37, minLevel: 32, maxLevel: 36, weight: 18 },
      { dexId: 109, minLevel: 30, maxLevel: 34, weight: 20 },
      { dexId: 110, minLevel: 34, maxLevel: 38, weight: 12 }, // Weezing
      { dexId: 89, minLevel: 34, maxLevel: 38, weight: 12 }, // Muk
      { dexId: 126, minLevel: 34, maxLevel: 38, weight: 20 }, // Magmar (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Mansion_(Kanto)",
  },
  pokemon_mansion_b1f: {
    walk: [
      { dexId: 132, minLevel: 30, maxLevel: 34, weight: 20 }, // Ditto
      { dexId: 110, minLevel: 34, maxLevel: 38, weight: 20 },
      { dexId: 89, minLevel: 34, maxLevel: 38, weight: 20 },
      { dexId: 58, minLevel: 32, maxLevel: 36, weight: 15 },
      { dexId: 37, minLevel: 32, maxLevel: 36, weight: 15 },
      { dexId: 126, minLevel: 36, maxLevel: 38, weight: 10 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Mansion_(Kanto)",
  },
  route_21: {
    walk: [
      { dexId: 114, minLevel: 17, maxLevel: 28, weight: 100 }, // Tangela (canonical FRLG patch!)
    ],
    surf: [
      { dexId: 72, minLevel: 5, maxLevel: 40, weight: 85 },
      { dexId: 73, minLevel: 30, maxLevel: 40, weight: 15 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_OCEAN,
    super_rod: FRLG_SUPER_ROD_OCEAN,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_21",
  },
  route_22: {
    walk: [
      { dexId: 19, minLevel: 2, maxLevel: 5, weight: 45 }, // Rattata
      { dexId: 56, minLevel: 2, maxLevel: 5, weight: 45 }, // Mankey
      { dexId: 21, minLevel: 3, maxLevel: 5, weight: 10 }, // Spearow
    ],
    surf: [
      { dexId: 54, minLevel: 20, maxLevel: 40, weight: 50 },
      { dexId: 79, minLevel: 20, maxLevel: 40, weight: 50 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: FRLG_SUPER_ROD_FRESHWATER,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_22",
  },
  route_23: {
    walk: [
      { dexId: 22, minLevel: 40, maxLevel: 44, weight: 25 }, // Fearow
      { dexId: 57, minLevel: 42, maxLevel: 44, weight: 25 }, // Primeape
      { dexId: 24, minLevel: 42, maxLevel: 44, weight: 25 }, // Arbok (FR)
      { dexId: 28, minLevel: 42, maxLevel: 44, weight: 25 }, // Sandslash (LG)
    ],
    surf: [
      { dexId: 54, minLevel: 25, maxLevel: 40, weight: 50 },
      { dexId: 79, minLevel: 25, maxLevel: 40, weight: 50 },
    ],
    old_rod: FRLG_OLD_ROD_COMMON,
    good_rod: FRLG_GOOD_ROD_FRESHWATER,
    super_rod: FRLG_SUPER_ROD_FRESHWATER,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_23",
  },
  victory_road: {
    walk: [
      { dexId: 95, minLevel: 40, maxLevel: 46, weight: 20 }, // Onix
      { dexId: 67, minLevel: 42, maxLevel: 46, weight: 25 }, // Machoke
      { dexId: 75, minLevel: 42, maxLevel: 46, weight: 25 }, // Graveler
      { dexId: 42, minLevel: 42, maxLevel: 44, weight: 15 }, // Golbat
      { dexId: 105, minLevel: 44, maxLevel: 46, weight: 15 }, // Marowak
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Kanto)",
  },
  victory_road_2f: {
    walk: [
      { dexId: 95, minLevel: 42, maxLevel: 48, weight: 20 },
      { dexId: 67, minLevel: 44, maxLevel: 48, weight: 25 },
      { dexId: 57, minLevel: 44, maxLevel: 46, weight: 20 }, // Primeape
      { dexId: 105, minLevel: 44, maxLevel: 48, weight: 20 },
      { dexId: 42, minLevel: 44, maxLevel: 46, weight: 15 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Kanto)",
  },
  victory_road_3f: {
    walk: [
      { dexId: 95, minLevel: 44, maxLevel: 48, weight: 20 },
      { dexId: 67, minLevel: 44, maxLevel: 48, weight: 25 },
      { dexId: 75, minLevel: 44, maxLevel: 48, weight: 20 },
      { dexId: 105, minLevel: 46, maxLevel: 48, weight: 20 },
      { dexId: 112, minLevel: 46, maxLevel: 48, weight: 15 }, // Rhydon
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Kanto)",
  },
  cerulean_cave_1f: {
    walk: [
      { dexId: 42, minLevel: 46, maxLevel: 55, weight: 20 }, // Golbat
      { dexId: 82, minLevel: 46, maxLevel: 55, weight: 15 }, // Magneton
      { dexId: 101, minLevel: 52, maxLevel: 58, weight: 15 }, // Electrode
      { dexId: 132, minLevel: 52, maxLevel: 60, weight: 15 }, // Ditto
      { dexId: 55, minLevel: 52, maxLevel: 58, weight: 15 }, // Golduck
      { dexId: 64, minLevel: 51, maxLevel: 58, weight: 10 }, // Kadabra
      { dexId: 202, minLevel: 55, maxLevel: 58, weight: 10 }, // Wobbuffet
    ],
    surf: [
      { dexId: 55, minLevel: 45, maxLevel: 55, weight: 50 },
      { dexId: 80, minLevel: 45, maxLevel: 55, weight: 50 },
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Cerulean_Cave",
  },
  cerulean_cave_2f: {
    walk: [
      { dexId: 64, minLevel: 55, maxLevel: 60, weight: 20 },
      { dexId: 82, minLevel: 55, maxLevel: 60, weight: 20 },
      { dexId: 112, minLevel: 55, maxLevel: 62, weight: 20 }, // Rhydon
      { dexId: 47, minLevel: 55, maxLevel: 60, weight: 15 }, // Parasect
      { dexId: 132, minLevel: 58, maxLevel: 64, weight: 15 },
      { dexId: 202, minLevel: 58, maxLevel: 64, weight: 10 },
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Cerulean_Cave",
  },
  cerulean_cave_b1f: {
    walk: [
      { dexId: 112, minLevel: 60, maxLevel: 65, weight: 25 },
      { dexId: 64, minLevel: 60, maxLevel: 65, weight: 20 },
      { dexId: 101, minLevel: 60, maxLevel: 64, weight: 15 },
      { dexId: 132, minLevel: 62, maxLevel: 67, weight: 20 },
      { dexId: 202, minLevel: 62, maxLevel: 66, weight: 10 },
      { dexId: 113, minLevel: 64, maxLevel: 64, weight: 10 },
    ],
    surf: [
      { dexId: 55, minLevel: 50, maxLevel: 60, weight: 50 },
      { dexId: 80, minLevel: 50, maxLevel: 60, weight: 50 },
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Cerulean_Cave",
  },

  // === SEVII ISLANDS 1–7 ===
  sevii_kindle_road: {
    walk: [
      { dexId: 77, minLevel: 31, maxLevel: 34, weight: 30 }, // Ponyta
      { dexId: 78, minLevel: 37, maxLevel: 40, weight: 15 }, // Rapidash
      { dexId: 22, minLevel: 36, maxLevel: 38, weight: 20 }, // Fearow
      { dexId: 52, minLevel: 31, maxLevel: 31, weight: 15 }, // Meowth
      { dexId: 53, minLevel: 37, maxLevel: 40, weight: 20 }, // Persian
    ],
    surf: [{ dexId: 72, minLevel: 30, maxLevel: 40, weight: 100 }],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Kindle_Road",
  },
  sevii_mt_ember: {
    walk: [
      { dexId: 77, minLevel: 32, maxLevel: 36, weight: 25 },
      { dexId: 78, minLevel: 38, maxLevel: 42, weight: 15 },
      { dexId: 126, minLevel: 36, maxLevel: 40, weight: 20 }, // Magmar
      { dexId: 218, minLevel: 34, maxLevel: 38, weight: 20 }, // Slugma
      { dexId: 219, minLevel: 38, maxLevel: 42, weight: 10 }, // Magcargo
      { dexId: 67, minLevel: 38, maxLevel: 40, weight: 10 }, // Machoke
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Mt._Ember",
  },
  sevii_berry_forest: {
    walk: [
      { dexId: 17, minLevel: 34, maxLevel: 37, weight: 20 }, // Pidgeotto
      { dexId: 44, minLevel: 35, maxLevel: 38, weight: 20 }, // Gloom
      { dexId: 70, minLevel: 35, maxLevel: 38, weight: 20 }, // Weepinbell
      { dexId: 96, minLevel: 34, maxLevel: 36, weight: 15 }, // Drowzee
      { dexId: 97, minLevel: 37, maxLevel: 40, weight: 15 }, // Hypno
      { dexId: 49, minLevel: 37, maxLevel: 40, weight: 10 }, // Venomoth
    ],
    surf: [
      { dexId: 54, minLevel: 30, maxLevel: 40, weight: 50 },
      { dexId: 79, minLevel: 30, maxLevel: 40, weight: 50 },
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Berry_Forest",
  },
  sevii_icefall_cave: {
    walk: [
      { dexId: 86, minLevel: 46, maxLevel: 50, weight: 25 }, // Seel
      { dexId: 87, minLevel: 50, maxLevel: 54, weight: 15 }, // Dewgong
      { dexId: 220, minLevel: 46, maxLevel: 50, weight: 25 }, // Swinub
      { dexId: 225, minLevel: 48, maxLevel: 52, weight: 15 }, // Delibird (FR)
      { dexId: 215, minLevel: 48, maxLevel: 52, weight: 15 }, // Sneasel (LG)
      { dexId: 131, minLevel: 48, maxLevel: 52, weight: 5 }, // Lapras (Back room!)
    ],
    surf: [
      { dexId: 86, minLevel: 42, maxLevel: 50, weight: 50 },
      { dexId: 131, minLevel: 45, maxLevel: 52, weight: 25 },
      { dexId: 194, minLevel: 44, maxLevel: 50, weight: 25 }, // Wooper
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Icefall_Cave",
  },
  sevii_five_isle_meadow: {
    walk: [
      { dexId: 161, minLevel: 46, maxLevel: 50, weight: 30 }, // Sentret
      { dexId: 187, minLevel: 46, maxLevel: 50, weight: 30 }, // Hoppip
      { dexId: 17, minLevel: 48, maxLevel: 52, weight: 20 },
      { dexId: 53, minLevel: 48, maxLevel: 52, weight: 20 },
    ],
    surf: [
      { dexId: 187, minLevel: 40, maxLevel: 50, weight: 40 },
      { dexId: 73, minLevel: 42, maxLevel: 50, weight: 30 },
      { dexId: 226, minLevel: 44, maxLevel: 50, weight: 30 }, // Mantine
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Five_Isle_Meadow",
  },
  sevii_lost_cave: {
    walk: [
      { dexId: 92, minLevel: 46, maxLevel: 50, weight: 30 },
      { dexId: 93, minLevel: 50, maxLevel: 54, weight: 25 },
      { dexId: 198, minLevel: 48, maxLevel: 52, weight: 25 }, // Murkrow (FR)
      { dexId: 200, minLevel: 48, maxLevel: 52, weight: 20 }, // Misdreavus (LG)
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Lost_Cave",
  },
  sevii_pattern_bush: {
    walk: [
      { dexId: 214, minLevel: 46, maxLevel: 52, weight: 25 }, // Heracross
      { dexId: 165, minLevel: 46, maxLevel: 50, weight: 25 }, // Ledyba
      { dexId: 167, minLevel: 46, maxLevel: 50, weight: 25 }, // Spinarak
      { dexId: 12, minLevel: 48, maxLevel: 52, weight: 13 }, // Butterfree
      { dexId: 15, minLevel: 48, maxLevel: 52, weight: 12 }, // Beedrill
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Pattern_Bush",
  },
  sevii_ruin_valley: {
    walk: [
      { dexId: 177, minLevel: 46, maxLevel: 50, weight: 25 }, // Natu
      { dexId: 193, minLevel: 46, maxLevel: 50, weight: 20 }, // Yanma
      { dexId: 202, minLevel: 48, maxLevel: 52, weight: 20 }, // Wobbuffet
      { dexId: 183, minLevel: 46, maxLevel: 50, weight: 20 }, // Marill
      { dexId: 194, minLevel: 46, maxLevel: 50, weight: 15 }, // Wooper
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Ruin_Valley",
  },
  sevii_sevault_canyon: {
    walk: [
      { dexId: 246, minLevel: 48, maxLevel: 52, weight: 25 }, // Larvitar!
      { dexId: 231, minLevel: 46, maxLevel: 50, weight: 25 }, // Phanpy
      { dexId: 227, minLevel: 48, maxLevel: 52, weight: 25 }, // Skarmory (FR)
      { dexId: 105, minLevel: 48, maxLevel: 52, weight: 15 }, // Marowak
      { dexId: 95, minLevel: 48, maxLevel: 52, weight: 10 }, // Onix
    ],
    rock_smash: FRLG_ROCK_SMASH_TABLE,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Sevault_Canyon",
  },
  sevii_tanoby_ruins: {
    walk: [
      { dexId: 201, minLevel: 25, maxLevel: 25, weight: 100 }, // Unown
    ],
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Tanoby_Ruins",
  },

  // === EXPANDED EMERALD UNDERWATER DIVE TRENCHES (Explicitly tagged expanded) ===
  kanto_seafoam_abyss: {
    walk: [
      { dexId: 170, minLevel: 32, maxLevel: 38, weight: 25 }, // Chinchou
      { dexId: 366, minLevel: 32, maxLevel: 38, weight: 20 }, // Clamperl
      { dexId: 120, minLevel: 30, maxLevel: 36, weight: 20 }, // Staryu
      { dexId: 90, minLevel: 30, maxLevel: 36, weight: 15 }, // Shellder
      { dexId: 138, minLevel: 34, maxLevel: 38, weight: 10 }, // Omanyte (ancient seabed)
      { dexId: 369, minLevel: 36, maxLevel: 42, weight: 10 }, // Relicanth
    ],
    sourceRef: "Expanded Emerald-style Underwater Dive Zone (Seafoam Abyss)",
  },
  kanto_cinnabar_trench: {
    walk: [
      { dexId: 222, minLevel: 34, maxLevel: 40, weight: 25 }, // Corsola
      { dexId: 140, minLevel: 34, maxLevel: 40, weight: 15 }, // Kabuto (volcanic seabed)
      { dexId: 116, minLevel: 32, maxLevel: 38, weight: 20 }, // Horsea
      { dexId: 117, minLevel: 36, maxLevel: 42, weight: 15 }, // Seadra
      { dexId: 131, minLevel: 38, maxLevel: 44, weight: 15 }, // Lapras
      { dexId: 369, minLevel: 38, maxLevel: 44, weight: 10 }, // Relicanth
    ],
    sourceRef: "Expanded Emerald-style Underwater Dive Zone (Cinnabar Thermal Trench)",
  },
  sevii_coral_depths: {
    walk: [
      { dexId: 222, minLevel: 45, maxLevel: 52, weight: 25 }, // Corsola
      { dexId: 226, minLevel: 45, maxLevel: 52, weight: 20 }, // Mantine
      { dexId: 170, minLevel: 44, maxLevel: 50, weight: 20 }, // Chinchou
      { dexId: 147, minLevel: 46, maxLevel: 52, weight: 20 }, // Dratini
      { dexId: 369, minLevel: 48, maxLevel: 54, weight: 15 }, // Relicanth
    ],
    sourceRef: "Expanded Emerald-style Underwater Dive Zone (Sevii Coral Depths)",
  },

  // === ANIME & MANGA LANDMARKS (Explicitly tagged anime/manga) ===
  anime_bills_lighthouse: {
    walk: [
      { dexId: 98, minLevel: 14, maxLevel: 18, weight: 50 }, // Krabby (EP013)
      { dexId: 147, minLevel: 18, maxLevel: 22, weight: 15 }, // Dratini sighting
      { dexId: 16, minLevel: 14, maxLevel: 18, weight: 35 },
    ],
    surf: [{ dexId: 72, minLevel: 15, maxLevel: 25, weight: 100 }],
    sourceRef: "Anime EP013 — Mystery at the Lighthouse",
  },
  anime_maidens_peak: {
    walk: [
      { dexId: 92, minLevel: 22, maxLevel: 26, weight: 65 }, // Gastly (EP020)
      { dexId: 93, minLevel: 26, maxLevel: 30, weight: 25 }, // Haunter
      { dexId: 129, minLevel: 20, maxLevel: 25, weight: 10 },
    ],
    sourceRef: "Anime EP020 — The Ghost of Maiden's Peak",
  },
  manga_viridian_shrine: {
    walk: [
      { dexId: 25, minLevel: 14, maxLevel: 18, weight: 40 }, // Pikachu (Yellow's forest bond)
      { dexId: 12, minLevel: 14, maxLevel: 18, weight: 30 }, // Butterfree
      { dexId: 15, minLevel: 14, maxLevel: 18, weight: 30 }, // Beedrill
    ],
    sourceRef: "Pokémon Adventures Manga — Viridian Forest Healer's Shrine",
  },
};
