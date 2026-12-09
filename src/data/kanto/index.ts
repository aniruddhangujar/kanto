import { WorldZone } from "@/data/worldMaps";
import { expandOpenWorldZones } from "@/data/openWorldExpander";
import { CanonSource } from "@/types/pokemon";
import { buildKantoCoreZones } from "./kantoWorldCore";
import { buildKantoDungeonsAndSeviiZones } from "./kantoDungeonsAndSevii";

export interface KantoMapNode {
  zoneId: string;
  name: string;
  x: number; // 0-100 percentage coordinate on geographic Kanto map
  y: number; // 0-100 percentage coordinate on geographic Kanto map
  kind: "city" | "town" | "league" | "route" | "dungeon" | "sevii" | "anime_manga" | "underwater";
  flyable: boolean;
  canonSource: CanonSource;
  regionGroup: "kanto_main" | "sevii_1_3" | "sevii_4_7" | "anime_manga" | "underwater";
  gymIndex?: number;
}

export interface KantoMapEdge {
  from: string;
  to: string;
  kind: "land" | "sea" | "cave" | "ferry" | "dive";
}

let cachedKantoZones: Record<string, WorldZone> | null = null;

export function getCompleteKantoZones(): Record<string, WorldZone> {
  if (!cachedKantoZones) {
    cachedKantoZones = expandOpenWorldZones({
      ...buildKantoCoreZones(),
      ...buildKantoDungeonsAndSeviiZones(),
    });
  }
  return cachedKantoZones;
}

export const KANTO_FLYABLE_TOWN_IDS: string[] = [
  "starter_town",
  "viridian_city",
  "pewter_city",
  "cerulean_city",
  "vermilion_city",
  "lavender_town",
  "celadon_city",
  "saffron_city",
  "fuchsia_city",
  "cinnabar_island",
  "indigo_plateau",
  "sevii_one_island",
  "sevii_two_island",
  "sevii_three_island",
  "sevii_four_island",
  "sevii_five_island",
  "sevii_six_island",
  "sevii_seven_island",
];

// Geographic Kanto + Sevii + Underwater + Anime/Manga Map Nodes (accurate FRLG relative layout)
export const KANTO_MAP_NODES: KantoMapNode[] = [
  // Mainland Towns & Cities (11)
  { zoneId: "starter_town", name: "Pallet Town", x: 24, y: 68, kind: "town", flyable: true, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "viridian_city", name: "Viridian City", x: 24, y: 52, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 7 },
  { zoneId: "pewter_city", name: "Pewter City", x: 24, y: 28, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 0 },
  { zoneId: "cerulean_city", name: "Cerulean City", x: 54, y: 26, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 1 },
  { zoneId: "vermilion_city", name: "Vermilion City", x: 54, y: 56, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 2 },
  { zoneId: "lavender_town", name: "Lavender Town", x: 76, y: 42, kind: "town", flyable: true, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "celadon_city", name: "Celadon City", x: 42, y: 42, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 3 },
  { zoneId: "saffron_city", name: "Saffron City", x: 54, y: 42, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 5 },
  { zoneId: "fuchsia_city", name: "Fuchsia City", x: 50, y: 74, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 4 },
  { zoneId: "cinnabar_island", name: "Cinnabar Island", x: 24, y: 84, kind: "city", flyable: true, canonSource: "frlg", regionGroup: "kanto_main", gymIndex: 6 },
  { zoneId: "indigo_plateau", name: "Indigo Plateau", x: 10, y: 20, kind: "league", flyable: true, canonSource: "frlg", regionGroup: "kanto_main" },

  // Major Landmarks & Dungeons
  { zoneId: "viridian_forest", name: "Viridian Forest", x: 21, y: 39, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "mt_moon_1f", name: "Mt. Moon", x: 39, y: 27, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "cerulean_cave_1f", name: "Cerulean Cave", x: 49, y: 19, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "route_25", name: "Cerulean Cape", x: 64, y: 16, kind: "route", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "rock_tunnel_1f", name: "Rock Tunnel", x: 76, y: 32, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "power_plant", name: "Power Plant", x: 85, y: 30, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "route_12", name: "Silence Bridge", x: 76, y: 56, kind: "route", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "route_17", name: "Cycling Road", x: 34, y: 58, kind: "route", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "safari_zone_center", name: "Safari Zone", x: 50, y: 67, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "seafoam_islands_1f", name: "Seafoam Islands", x: 37, y: 84, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },
  { zoneId: "victory_road", name: "Victory Road", x: 10, y: 32, kind: "dungeon", flyable: false, canonSource: "frlg", regionGroup: "kanto_main" },

  // Emerald Underwater Dive Zones (Expanded)
  { zoneId: "kanto_seafoam_abyss", name: "Seafoam Abyss [Dive]", x: 43, y: 88, kind: "underwater", flyable: false, canonSource: "expanded", regionGroup: "underwater" },
  { zoneId: "kanto_cinnabar_trench", name: "Cinnabar Trench [Dive]", x: 17, y: 76, kind: "underwater", flyable: false, canonSource: "expanded", regionGroup: "underwater" },

  // Anime & Manga Landmarks
  { zoneId: "anime_bills_lighthouse", name: "Bill's Lighthouse", x: 77, y: 15, kind: "anime_manga", flyable: false, canonSource: "anime", regionGroup: "anime_manga" },
  { zoneId: "anime_pokemon_tech", name: "Pokémon Tech", x: 32, y: 17, kind: "anime_manga", flyable: false, canonSource: "anime", regionGroup: "anime_manga" },
  { zoneId: "manga_viridian_shrine", name: "Forest Shrine", x: 12, y: 40, kind: "anime_manga", flyable: false, canonSource: "manga", regionGroup: "anime_manga" },
  { zoneId: "anime_maidens_peak", name: "Maiden's Peak", x: 44, y: 56, kind: "anime_manga", flyable: false, canonSource: "anime", regionGroup: "anime_manga" },
  { zoneId: "anime_dark_city", name: "Dark City", x: 67, y: 76, kind: "anime_manga", flyable: false, canonSource: "anime", regionGroup: "anime_manga" },
  { zoneId: "anime_new_island", name: "New Island", x: 59, y: 86, kind: "anime_manga", flyable: false, canonSource: "anime", regionGroup: "anime_manga" },

  // Sevii Islands 1–7 (Lower Archipelago Strip)
  { zoneId: "sevii_one_island", name: "One Island", x: 14, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_1_3" },
  { zoneId: "sevii_two_island", name: "Two Island", x: 27, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_1_3" },
  { zoneId: "sevii_three_island", name: "Three Island", x: 40, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_1_3" },
  { zoneId: "sevii_four_island", name: "Four Island", x: 54, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_4_7" },
  { zoneId: "sevii_five_island", name: "Five Island", x: 67, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_4_7" },
  { zoneId: "sevii_six_island", name: "Six Island", x: 80, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_4_7" },
  { zoneId: "sevii_seven_island", name: "Seven Island", x: 92, y: 95, kind: "sevii", flyable: true, canonSource: "frlg", regionGroup: "sevii_4_7" },
];

export const KANTO_MAP_EDGES: KantoMapEdge[] = [
  { from: "starter_town", to: "viridian_city", kind: "land" },
  { from: "viridian_city", to: "viridian_forest", kind: "land" },
  { from: "viridian_forest", to: "pewter_city", kind: "land" },
  { from: "pewter_city", to: "mt_moon_1f", kind: "land" },
  { from: "mt_moon_1f", to: "cerulean_city", kind: "cave" },
  { from: "cerulean_city", to: "route_25", kind: "land" },
  { from: "route_25", to: "anime_bills_lighthouse", kind: "land" },
  { from: "cerulean_city", to: "saffron_city", kind: "land" },
  { from: "saffron_city", to: "vermilion_city", kind: "land" },
  { from: "saffron_city", to: "celadon_city", kind: "land" },
  { from: "saffron_city", to: "lavender_town", kind: "land" },
  { from: "cerulean_city", to: "rock_tunnel_1f", kind: "land" },
  { from: "rock_tunnel_1f", to: "lavender_town", kind: "cave" },
  { from: "rock_tunnel_1f", to: "power_plant", kind: "sea" },
  { from: "lavender_town", to: "route_12", kind: "land" },
  { from: "vermilion_city", to: "route_12", kind: "land" },
  { from: "route_12", to: "fuchsia_city", kind: "land" },
  { from: "celadon_city", to: "route_17", kind: "land" },
  { from: "route_17", to: "fuchsia_city", kind: "land" },
  { from: "fuchsia_city", to: "safari_zone_center", kind: "land" },
  { from: "fuchsia_city", to: "seafoam_islands_1f", kind: "sea" },
  { from: "seafoam_islands_1f", to: "cinnabar_island", kind: "sea" },
  { from: "cinnabar_island", to: "starter_town", kind: "sea" },
  { from: "viridian_city", to: "victory_road", kind: "land" },
  { from: "victory_road", to: "indigo_plateau", kind: "cave" },
  { from: "seafoam_islands_1f", to: "kanto_seafoam_abyss", kind: "dive" },
  { from: "cinnabar_island", to: "kanto_cinnabar_trench", kind: "dive" },
  { from: "sevii_one_island", to: "sevii_two_island", kind: "ferry" },
  { from: "sevii_two_island", to: "sevii_three_island", kind: "ferry" },
  { from: "sevii_three_island", to: "sevii_four_island", kind: "ferry" },
  { from: "sevii_four_island", to: "sevii_five_island", kind: "ferry" },
  { from: "sevii_five_island", to: "sevii_six_island", kind: "ferry" },
  { from: "sevii_six_island", to: "sevii_seven_island", kind: "ferry" },
];
