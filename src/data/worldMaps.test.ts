import { describe, expect, it } from "vitest";
import { getRegionEliteFour, getRegionGyms, getUnlockedHMs, REGION_LIST } from "./regions";
import { getRegionZones, REGION_VILLAINS, rollWildEncounter } from "./worldMaps";

describe("Connected World Maps (All 9 Regions)", () => {
  it("generates a valid connected world graph for every region", () => {
    for (const region of REGION_LIST) {
      const zones = getRegionZones(region);

      expect(zones.starter_town).toBeDefined();
      expect(zones.starter_town.name).toBe(region.starterTown);
      expect(zones.route_1.name).toBe(region.routeName);

      // Every exit and building door must target an existing zone in the region
      for (const zone of Object.values(zones)) {
        for (const exit of zone.exits) {
          expect(zones[exit.targetZoneId]).toBeDefined();
        }
        for (const building of zone.buildings) {
          expect(zones[building.targetZoneId]).toBeDefined();
          expect(["interior", "cave"]).toContain(zones[building.targetZoneId].type);
        }
      }

      // Every interior must have at least one exit
      const interiors = Object.values(zones).filter((z) => z.type === "interior");
      expect(interiors.length).toBeGreaterThanOrEqual(5);
      for (const interior of interiors) {
        expect(interior.exits.length).toBeGreaterThan(0);
      }
    }
  });

  it("connects starter_town -> route_1 -> forest_village -> cavern -> gym_city -> league_plateau (and canonical Kanto graph)", () => {
    for (const region of REGION_LIST) {
      const zones = getRegionZones(region);
      expect(zones.starter_town.exits.some((e) => e.targetZoneId === "route_1")).toBe(true);
      expect(zones.victory_road).toBeDefined();

      if (region.id === "kanto") {
        expect(zones.route_1.exits.some((e) => e.targetZoneId === "viridian_city")).toBe(true);
        expect(zones.viridian_city).toBeDefined();
        expect(zones.pewter_city).toBeDefined();
        expect(zones.cerulean_city).toBeDefined();
        expect(zones.vermilion_city).toBeDefined();
        expect(zones.lavender_town).toBeDefined();
        expect(zones.celadon_city).toBeDefined();
        expect(zones.saffron_city).toBeDefined();
        expect(zones.fuchsia_city).toBeDefined();
        expect(zones.cinnabar_island).toBeDefined();
        expect(zones.indigo_plateau).toBeDefined();
      } else {
        expect(zones.route_1.exits.some((e) => e.targetZoneId === "forest_village")).toBe(true);
        expect(zones.forest_village.exits.some((e) => e.targetZoneId === "cavern")).toBe(true);
        expect(zones.cavern.exits.some((e) => e.targetZoneId === "gym_city")).toBe(true);
        expect(zones.gym_city.exits.some((e) => e.targetZoneId === "league_plateau")).toBe(true);
        expect(zones.sea_route).toBeDefined();
      }
    }
  });

  it("provides 8 Gyms, 4 Elite Four, and HM unlocks per region", () => {
    for (const region of REGION_LIST) {
      expect(getRegionGyms(region.id).length).toBe(8);
      expect(getRegionEliteFour(region.id).length).toBe(4);
    }
    expect(getUnlockedHMs(0)).toEqual([]);
    expect(getUnlockedHMs(2)).toEqual(["Cut"]);
    expect(getUnlockedHMs(4)).toEqual(["Cut", "Surf"]);
    expect(getUnlockedHMs(6)).toEqual(["Cut", "Surf", "Strength"]);
    expect(getUnlockedHMs(8)).toEqual(["Cut", "Surf", "Strength", "Waterfall"]);
  });

  it("rolls route-specific wild encounters within level bounds", () => {
    const region = REGION_LIST[0];
    const zones = getRegionZones(region);
    const enc = rollWildEncounter(zones.route_1, region);
    expect(enc.dexId).toBeGreaterThan(0);
    expect(enc.level).toBeGreaterThanOrEqual(2);
    expect(enc.level).toBeLessThanOrEqual(10);

    const seaZone = zones.route_19 ?? zones.sea_route;
    const surfEnc = rollWildEncounter(seaZone, region, true);
    expect(surfEnc.dexId).toBeGreaterThan(0);
    expect(surfEnc.level).toBeGreaterThanOrEqual(5);
  });

  it("builds HGSS-accurate Johto New Bark Town with Elm's Lab, Player's House, wind turbines, and signs", () => {
    const johto = REGION_LIST.find((r) => r.id === "johto")!;
    const zones = getRegionZones(johto);
    const nbt = zones.starter_town;

    expect(nbt.name).toBe("New Bark Town");
    expect(nbt.buildings.some((b) => b.id === "elms_lab" && b.targetZoneId === "lab_interior")).toBe(true);
    expect(nbt.buildings.some((b) => b.id === "player_house" && b.targetZoneId === "player_house_interior")).toBe(true);
    expect(nbt.windTurbines?.length).toBe(4);
    expect(nbt.signs?.some((s) => s.kind === "signpost")).toBe(true);
    expect(nbt.signs?.some((s) => s.kind === "mailbox")).toBe(true);
    expect(zones.player_house_interior.npcs.some((n) => n.name === "Mom" && n.action.type === "heal")).toBe(true);
    expect(zones.lab_interior.npcs.some((n) => n.name === "Professor Elm")).toBe(true);
  });

  it("includes underwater reefs, dive spots, dynamax dens, bushes, and regional villains across all 9 regions", () => {
    for (const region of REGION_LIST) {
      const zones = getRegionZones(region);
      const underwaterZones = Object.values(zones).filter((z) => z.type === "underwater");
      expect(underwaterZones.length).toBeGreaterThan(0);
      expect(underwaterZones.some((u) => u.diveSpots?.some((d) => d.isSurface))).toBe(true);
      expect(Object.values(zones).some((z) => (z.diveSpots?.length ?? 0) > 0 && z.type !== "underwater")).toBe(true);
      expect(zones.route_1.dynamaxDens?.length).toBeGreaterThan(0);
      expect(zones.victory_road.dynamaxDens?.some((d) => d.rareBeam)).toBe(true);
      expect(zones.route_1.bushes?.length).toBeGreaterThan(0);
      expect(zones.route_1.roamingCount).toBeGreaterThan(0);
      const villain = REGION_VILLAINS[region.id];
      const hasBoss = Object.values(zones).some((z) =>
        z.npcs.some((n) => n.name.includes("Giovanni") || n.name === villain.bossName)
      );
      expect(hasBoss).toBe(true);
    }
  });
});
