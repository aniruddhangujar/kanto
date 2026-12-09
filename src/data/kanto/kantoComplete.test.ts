import { describe, expect, it } from "vitest";
import { getCompleteKantoZones, KANTO_FLYABLE_TOWN_IDS, KANTO_MAP_EDGES, KANTO_MAP_NODES } from "./index";
import { KANTO_SEVII_SPECIES } from "../kantoSpecies";
import { SPECIES_CATALOG, createPokemonInstance, canPokemonFly, canPokemonSurf } from "../pokemonCatalog";
import { MOVES_DB } from "../moves";
import {
  KANTO_GYM_LEADERS,
  KANTO_ELITE_FOUR,
  getChampionBlueTeam,
  getRivalBlueTeam,
  KANTO_BOSS_TRAINERS,
} from "./kantoTrainers";
import { KANTO_ENCOUNTERS } from "./kantoEncounters";
import { KANTO_RESEARCH_MANIFEST, PRESERVED_MECHANICS_INVENTORY } from "./researchManifest";
import { migrateSaveData } from "../saveMigration";
import { checkBuildingAccess } from "../worldMaps";
import type { KantoStoryFlag } from "@/types/pokemon";

describe("Complete Kanto Region — Geography, Graph & Content Integrity", () => {
  const zones = getCompleteKantoZones();

  it("includes all 11 mainland Kanto towns/cities, Routes 1–25, multi-floor dungeons, all 7 Sevii Islands, Dive trenches, and Anime/Manga landmarks", () => {
    const requiredMainland = [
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
    ];
    for (const id of requiredMainland) {
      expect(zones[id], `Missing mainland town/city: ${id}`).toBeDefined();
    }

    for (let r = 1; r <= 25; r++) {
      expect(zones[`route_${r}`], `Missing Route ${r}`).toBeDefined();
    }

    const requiredDungeons = [
      "viridian_forest",
      "mt_moon_1f",
      "mt_moon_b1f",
      "mt_moon_b2f",
      "digletts_cave",
      "rock_tunnel_1f",
      "rock_tunnel_b1f",
      "rocket_hideout_b1f",
      "rocket_hideout_b4f",
      "pokemon_tower_1f",
      "pokemon_tower_3f",
      "pokemon_tower_5f",
      "pokemon_tower_7f",
      "silph_co_1f",
      "silph_co_5f",
      "silph_co_11f",
      "safari_zone_gate",
      "safari_zone_center",
      "safari_zone_east",
      "safari_zone_north",
      "safari_zone_west",
      "power_plant",
      "pokemon_mansion_1f",
      "pokemon_mansion_2f",
      "pokemon_mansion_b1f",
      "seafoam_islands_1f",
      "seafoam_islands_b2f",
      "seafoam_islands_b4f",
      "victory_road",
      "victory_road_2f",
      "victory_road_3f",
      "cerulean_cave_1f",
      "cerulean_cave_2f",
      "cerulean_cave_b1f",
    ];
    for (const id of requiredDungeons) {
      expect(zones[id], `Missing dungeon floor: ${id}`).toBeDefined();
    }

    const requiredSevii = [
      "sevii_one_island",
      "sevii_two_island",
      "sevii_three_island",
      "sevii_four_island",
      "sevii_five_island",
      "sevii_six_island",
      "sevii_seven_island",
      "sevii_navel_rock",
      "sevii_birth_island",
    ];
    for (const id of requiredSevii) {
      expect(zones[id], `Missing Sevii Island location: ${id}`).toBeDefined();
    }

    const requiredUnderwater = [
      "kanto_seafoam_abyss",
      "kanto_cinnabar_trench",
      "sevii_coral_depths",
    ];
    for (const id of requiredUnderwater) {
      expect(zones[id], `Missing underwater Dive zone: ${id}`).toBeDefined();
      expect(zones[id].type).toBe("underwater");
    }

    const requiredAnimeManga = [
      "anime_bills_lighthouse",
      "anime_maidens_peak",
      "anime_pokemon_tech",
      "anime_aj_gym",
      "anime_p1_arena",
      "anime_dark_city",
      "anime_new_island",
      "manga_viridian_shrine",
    ];
    for (const id of requiredAnimeManga) {
      expect(zones[id], `Missing Anime/Manga landmark: ${id}`).toBeDefined();
      expect(["anime", "manga"]).toContain(zones[id].canonSource);
    }
  });

  it("has zero dangling exits, building doors, dive spots, ferry destinations, or map nodes", () => {
    for (const zone of Object.values(zones)) {
      for (const exit of zone.exits) {
        expect(zones[exit.targetZoneId], `Dangling exit from ${zone.id} -> ${exit.targetZoneId}`).toBeDefined();
      }
      for (const b of zone.buildings) {
        expect(zones[b.targetZoneId], `Dangling building door from ${zone.id} -> ${b.targetZoneId}`).toBeDefined();
      }
      for (const ds of zone.diveSpots || []) {
        expect(zones[ds.targetZoneId], `Dangling dive spot from ${zone.id} -> ${ds.targetZoneId}`).toBeDefined();
      }
      for (const npc of zone.npcs) {
        if (npc.action.type === "story_event" && npc.action.ferryDestinations) {
          for (const dest of npc.action.ferryDestinations) {
            expect(zones[dest.zoneId], `Dangling ferry target from ${zone.id} -> ${dest.zoneId}`).toBeDefined();
          }
        }
      }
    }

    for (const townId of KANTO_FLYABLE_TOWN_IDS) {
      expect(zones[townId], `Dangling flyable town ID: ${townId}`).toBeDefined();
    }
    for (const node of KANTO_MAP_NODES) {
      expect(zones[node.zoneId], `Dangling map node: ${node.zoneId}`).toBeDefined();
    }
    const nodeIds = new Set(KANTO_MAP_NODES.map((n) => n.zoneId));
    for (const edge of KANTO_MAP_EDGES) {
      expect(nodeIds.has(edge.from), `Missing map edge source: ${edge.from}`).toBe(true);
      expect(nodeIds.has(edge.to), `Missing map edge target: ${edge.to}`).toBe(true);
    }
  });

  it("includes all 151 original Kanto species in SPECIES_CATALOG with valid learnset moves", () => {
    for (let dex = 1; dex <= 151; dex++) {
      expect(SPECIES_CATALOG[dex], `Missing Kanto species #${dex}`).toBeDefined();
      expect(KANTO_SEVII_SPECIES[dex], `Missing KANTO_SEVII_SPECIES #${dex}`).toBeDefined();
      for (const m of KANTO_SEVII_SPECIES[dex].levelUpMoves) {
        expect(MOVES_DB[m.moveId], `Unknown move ${m.moveId} on species #${dex}`).toBeDefined();
      }
    }
  });

  it("validates every single encounter table entry references a valid species and level range", () => {
    for (const [zoneId, table] of Object.entries(KANTO_ENCOUNTERS)) {
      expect(zones[zoneId], `Encounter table for unknown zone ${zoneId}`).toBeDefined();
      for (const methodList of Object.values(table)) {
        if (!Array.isArray(methodList)) continue;
        for (const entry of methodList) {
          expect(SPECIES_CATALOG[entry.dexId], `Unknown dexId ${entry.dexId} in ${zoneId}`).toBeDefined();
          expect(entry.minLevel).toBeGreaterThanOrEqual(1);
          expect(entry.maxLevel).toBeGreaterThanOrEqual(entry.minLevel);
          expect(entry.weight).toBeGreaterThan(0);
        }
      }
    }
  });

  it("validates all 8 Gym Leaders, Elite Four (initial & rematch), Champion Blue (all 3 starters), Rival Blue, and Boss Trainers have valid species and moves", () => {
    expect(KANTO_GYM_LEADERS.length).toBe(8);
    expect(KANTO_ELITE_FOUR.length).toBe(4);

    const checkTeam = (label: string, team: { dexId: number; level: number; moves?: string[] }[]) => {
      expect(team.length, `Empty team for ${label}`).toBeGreaterThan(0);
      for (const mon of team) {
        expect(SPECIES_CATALOG[mon.dexId], `Invalid dexId ${mon.dexId} in ${label}`).toBeDefined();
        expect(mon.level).toBeGreaterThanOrEqual(1);
        for (const mv of mon.moves || []) {
          expect(MOVES_DB[mv], `Invalid move ${mv} in ${label}`).toBeDefined();
        }
      }
    };

    for (const gym of KANTO_GYM_LEADERS) {
      expect(zones[gym.gymZoneId], `Missing Gym zone ${gym.gymZoneId}`).toBeDefined();
      checkTeam(gym.name, gym.team);
    }

    for (const e4 of KANTO_ELITE_FOUR) {
      expect(zones[e4.zoneId], `Missing Elite Four zone ${e4.zoneId}`).toBeDefined();
      checkTeam(e4.name, e4.team);
      checkTeam(`${e4.name} Rematch`, e4.rematchTeam);
    }

    for (const starter of [1, 4, 7]) {
      const initial = getChampionBlueTeam(starter, false);
      const rematch = getChampionBlueTeam(starter, true);
      expect(initial.length).toBe(6);
      expect(rematch.length).toBe(6);
      checkTeam(`Champion Blue (starter ${starter})`, initial);
      checkTeam(`Champion Blue Rematch (starter ${starter})`, rematch);
    }

    for (const stage of ["pallet", "route22", "cerulean", "ss_anne", "tower", "silph", "route22_late"] as const) {
      checkTeam(`Rival Blue (${stage})`, getRivalBlueTeam(stage, 4));
    }

    for (const [key, boss] of Object.entries(KANTO_BOSS_TRAINERS)) {
      checkTeam(`Boss ${key}`, boss.team);
    }
  });

  it("supports Let's Go flying/surfing mount checks, save v1->v2 migration, and Bulbapedia research manifest", () => {
    const charizard = createPokemonInstance(6, 50);
    const lapras = createPokemonInstance(131, 40);
    expect(canPokemonFly(charizard)).toBe(true);
    expect(canPokemonSurf(lapras)).toBe(true);

    const legacyV1 = {
      regionId: "kanto",
      zoneId: "gym_city",
      spawnPos: { x: 400, y: 400 },
      isChampion: false,
      party: [charizard],
      pcBox: [],
      bag: { "poke-ball": 12, "hm-cut": 1 },
      money: 9999,
      badges: ["Boulder Badge", "Cascade Badge"],
      defeatedTrainers: ["t1"],
      collectedTreasures: ["c1"],
    };
    const migrated = migrateSaveData(legacyV1);
    expect(migrated.version).toBe(2);
    expect(migrated.zoneId).toBe("pewter_city");
    expect(migrated.money).toBe(9999);
    expect(migrated.party.length).toBe(1);
    expect(migrated.unlockedHms).toContain("Cut");
    expect(migrated.discoveredZones).toContain("starter_town");
    expect(migrated.discoveredZones).toContain("pewter_city");

    expect(KANTO_RESEARCH_MANIFEST.length).toBeGreaterThanOrEqual(8);
    expect(PRESERVED_MECHANICS_INVENTORY.length).toBeGreaterThanOrEqual(8);
  });

  it("expands forests, caverns, shrines, routes, and underwater zones into rich open-world maps with in-bounds portal targets", () => {
    const forest = zones.viridian_forest;
    const shrine = zones.manga_viridian_shrine;
    const mtMoon = zones.mt_moon_1f;
    const route1 = zones.route_1;

    expect(forest.width).toBeGreaterThanOrEqual(2400);
    expect(forest.height).toBeGreaterThanOrEqual(1700);
    expect(shrine.width).toBeGreaterThanOrEqual(2400);
    expect(shrine.height).toBeGreaterThanOrEqual(1700);
    expect(mtMoon.width).toBeGreaterThanOrEqual(2400);
    expect(mtMoon.height).toBeGreaterThanOrEqual(1700);
    expect(route1.width).toBeGreaterThanOrEqual(2200);

    expect(shrine.trees.length).toBeGreaterThanOrEqual(30);
    expect(shrine.tallGrass.length).toBeGreaterThanOrEqual(5);
    expect(mtMoon.rocks.length).toBeGreaterThanOrEqual(30);
    expect(shrine.treasures?.length ?? 0).toBeGreaterThanOrEqual(3);

    // Every cross-zone exit, building door, and dive spot target must land strictly inside its destination zone
    for (const zone of Object.values(zones)) {
      for (const ex of zone.exits) {
        const dst = zones[ex.targetZoneId];
        expect(ex.targetX).toBeGreaterThanOrEqual(0);
        expect(ex.targetX).toBeLessThanOrEqual(dst.width);
        expect(ex.targetY).toBeGreaterThanOrEqual(0);
        expect(ex.targetY).toBeLessThanOrEqual(dst.height);
      }
      for (const b of zone.buildings) {
        const dst = zones[b.targetZoneId];
        expect(b.targetX).toBeGreaterThanOrEqual(0);
        expect(b.targetX).toBeLessThanOrEqual(dst.width);
        expect(b.targetY).toBeGreaterThanOrEqual(0);
        expect(b.targetY).toBeLessThanOrEqual(dst.height);
      }
    }
  });

  it("locks Viridian City Gym until the 7th Gym (Blaine) and Kanto story plots are completed", () => {
    const viridianGymBldg = zones.viridian_city.buildings.find((b) => b.id === "viridian_gym_bldg");
    expect(viridianGymBldg).toBeDefined();

    // Locked at game start
    const startCheck = checkBuildingAccess(viridianGymBldg!, 0, []);
    expect(startCheck.allowed).toBe(false);
    expect(startCheck.missingBadges).toBe(7);

    // Still locked with 7 badges + gym flags if Team Rocket story plots are incomplete
    const onlyGymsFlags: KantoStoryFlag[] = [
      "brock_defeated",
      "misty_defeated",
      "surge_defeated",
      "erika_defeated",
      "koga_defeated",
      "sabrina_defeated",
      "blaine_defeated",
    ];
    expect(checkBuildingAccess(viridianGymBldg!, 7, onlyGymsFlags).allowed).toBe(false);

    // Still locked with story plots done if 7th Gym (Blaine) / 7th badge is missing
    const missingBlaineFlags: KantoStoryFlag[] = [
      "brock_defeated",
      "misty_defeated",
      "surge_defeated",
      "erika_defeated",
      "koga_defeated",
      "sabrina_defeated",
      "silph_scope_obtained",
      "pokemon_tower_cleared",
      "silph_co_liberated",
    ];
    expect(checkBuildingAccess(viridianGymBldg!, 6, missingBlaineFlags).allowed).toBe(false);

    // Unlocked once all 7 prior gyms (including Blaine) and all Kanto story plots are complete
    const fullFlags: KantoStoryFlag[] = [...missingBlaineFlags, "blaine_defeated"];
    expect(checkBuildingAccess(viridianGymBldg!, 7, fullFlags).allowed).toBe(true);
  });

  it("seals Route 2's eastern Diglett's Cave lane behind HM01 Cut and separates Route 2 South from Pewter City via Viridian Forest", () => {
    const r2 = zones.route_2;
    const hedges = r2.hedges || [];
    const cutObs = (r2.obstacles || []).find((o) => o.id === "r2_cut_1");
    expect(hedges.length).toBe(3);
    expect(cutObs).toBeDefined();

    // Horizontal forest wall must span from left edge (x=0) into the vertical eastern hedgerow, splitting Viridian side from Pewter side
    const horizHedge = hedges.find((h) => h.w > h.h);
    const vertHedges = hedges.filter((h) => h.h > h.w).sort((a, b) => a.y - b.y);
    expect(horizHedge).toBeDefined();
    expect(vertHedges.length).toBe(2);

    const [topHedge, botHedge] = vertHedges;
    expect(horizHedge!.x).toBe(0);
    expect(horizHedge!.x + horizHedge!.w).toBeGreaterThanOrEqual(topHedge.x);

    const pewterExit = r2.exits.find((e) => e.id === "r2_to_pewter")!;
    const viridianExit = r2.exits.find((e) => e.id === "r2_to_viridian")!;
    const vfSouthExit = r2.exits.find((e) => e.id === "r2_to_vforest")!;
    const vfNorthExit = r2.exits.find((e) => e.id === "r2_to_vforest_north")!;
    expect(pewterExit.rect.y).toBeLessThan(horizHedge!.y);
    expect(vfNorthExit.rect.y).toBeLessThan(horizHedge!.y);
    expect(viridianExit.rect.y).toBeGreaterThan(horizHedge!.y + horizHedge!.h);
    expect(vfSouthExit.rect.y).toBeGreaterThan(horizHedge!.y + horizHedge!.h);

    expect(topHedge.y).toBe(0);
    expect(botHedge.y + botHedge.h).toBeGreaterThanOrEqual(r2.height - 2);

    // Cut obstacle (radius 30) must overlap both the top and bottom hedges (with player pad 14) so zero squeeze-through exists
    const gapTop = topHedge.y + topHedge.h;
    const gapBot = botHedge.y;
    expect(gapBot - gapTop).toBeGreaterThan(28); // passable once cut
    expect(cutObs!.y - 30).toBeLessThanOrEqual(gapTop + 14);
    expect(cutObs!.y + 30).toBeGreaterThanOrEqual(gapBot - 14);
  });
});
