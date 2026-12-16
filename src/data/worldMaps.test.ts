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

  it("ensures every region has a completely distinct hometown, village, and gym city (no two regions look the same)", () => {
    const buildingSignature = (z: ReturnType<typeof getRegionZones>[string]) =>
      z.buildings
        .map((b) => `${b.x},${b.y},${b.w},${b.h},${b.style ?? "default"},${b.label}`)
        .sort()
        .join("|");

    const visualSignature = (z: ReturnType<typeof getRegionZones>[string]) =>
      JSON.stringify({
        ground: z.groundColor,
        path: z.pathColor,
        treeStyle: z.treeStyle ?? "default",
        paths: z.paths ?? [],
        terrain: (z.terrainZones ?? []).map((t) => `${t.kind}:${t.x},${t.y},${t.w},${t.h}`),
        landmarks: (z.landmarks ?? []).map((l) => `${l.kind}:${l.x},${l.y}`),
        turbines: (z.windTurbines ?? []).length,
        ponds: z.waterPonds.map((p) => `${p.x},${p.y},${p.w},${p.h}`),
        exitDirs: z.exits.map((e) => e.direction).sort(),
      });

    const hometowns = REGION_LIST.map((r) => ({ region: r, zone: getRegionZones(r).starter_town }));
    const hometownStyles = new Set<string>();

    // Every pair of the 9 hometowns must differ in building layout, path/visual layout, motto, and Bulbapedia source
    for (let i = 0; i < hometowns.length; i++) {
      const a = hometowns[i];
      expect(a.zone.sourceRef).toMatch(/^https:\/\/bulbapedia\.bulbagarden\.net\/wiki\//);
      expect(a.zone.subtitle.length).toBeGreaterThan(8);
      for (const b of a.zone.buildings) {
        if (b.style) hometownStyles.add(b.style);
      }

      for (let j = i + 1; j < hometowns.length; j++) {
        const b = hometowns[j];
        expect(
          buildingSignature(a.zone),
          `${a.region.id} and ${b.region.id} hometowns must not share building layout`
        ).not.toBe(buildingSignature(b.zone));
        expect(
          visualSignature(a.zone),
          `${a.region.id} and ${b.region.id} hometowns must not share terrain/path/landmark visuals`
        ).not.toBe(visualSignature(b.zone));
        expect(a.zone.subtitle).not.toBe(b.zone.subtitle);
        expect(a.zone.sourceRef).not.toBe(b.zone.sourceRef);
      }
    }

    // Distinct regional architectural styles across hometowns
    expect(hometownStyles.size).toBeGreaterThanOrEqual(9);

    // Every pair of the 8 non-Kanto regions must also have distinct forest_village and gym_city layouts
    const nonKanto = REGION_LIST.filter((r) => r.id !== "kanto");
    for (const zoneKey of ["forest_village", "gym_city"] as const) {
      const entries = nonKanto.map((r) => ({ region: r, zone: getRegionZones(r)[zoneKey] }));
      for (let i = 0; i < entries.length; i++) {
        expect(entries[i].zone.sourceRef).toMatch(/^https:\/\/bulbapedia\.bulbagarden\.net\/wiki\//);
        for (let j = i + 1; j < entries.length; j++) {
          expect(
            buildingSignature(entries[i].zone),
            `${entries[i].region.id} and ${entries[j].region.id} ${zoneKey} must not share building layout`
          ).not.toBe(buildingSignature(entries[j].zone));
          expect(
            visualSignature(entries[i].zone),
            `${entries[i].region.id} and ${entries[j].region.id} ${zoneKey} must not share visuals`
          ).not.toBe(visualSignature(entries[j].zone));
          expect(entries[i].zone.name).not.toBe(entries[j].zone.name);
        }
      }
    }
  });

  it("matches Bulbapedia canonical landmarks, buildings, exit directions, and towns for all 9 regions", () => {
    const byId = (id: string) => getRegionZones(REGION_LIST.find((r) => r.id === id)!);

    // 1. Kanto — Pallet Town
    const kanto = byId("kanto");
    expect(kanto.starter_town.subtitle).toContain("Shades of your journey await!");
    expect(kanto.starter_town.buildings.some((b) => b.label === "OAK'S LAB")).toBe(true);
    expect(kanto.starter_town.buildings.some((b) => b.label === "BLUE'S HOUSE")).toBe(true);
    expect(kanto.starter_town.fences?.length).toBeGreaterThanOrEqual(2);
    expect(kanto.starter_town.signs?.some((s) => s.kind === "mailbox")).toBe(true);
    expect(kanto.starter_town.exits.some((e) => e.direction === "south" && e.targetZoneId === "route_21")).toBe(true);

    // 2. Johto — New Bark Town, Cherrygrove City, Violet City
    const johto = byId("johto");
    expect(johto.starter_town.exits.some((e) => e.direction === "west" && e.targetZoneId === "route_1")).toBe(true);
    expect(johto.forest_village.name).toBe("Cherrygrove City");
    expect(johto.forest_village.treeStyle).toBe("sakura");
    expect(johto.gym_city.name).toBe("Violet City");
    expect(johto.gym_city.buildings.some((b) => b.style === "johto_pagoda" && b.label === "SPROUT TOWER")).toBe(true);
    expect(johto.gym_city.terrainZones?.some((t) => t.kind === "bridge")).toBe(true);

    // 3. Hoenn — Littleroot Town, Oldale Town, Rustboro City
    const hoenn = byId("hoenn");
    expect(hoenn.starter_town.name).toBe("Littleroot Town");
    expect(hoenn.starter_town.subtitle).toContain("can't be shaded any hue");
    expect(hoenn.starter_town.landmarks?.some((l) => l.kind === "moving_truck")).toBe(true);
    expect(hoenn.starter_town.buildings.some((b) => b.style === "hoenn_lab")).toBe(true);
    expect(hoenn.starter_town.npcs.some((n) => n.name === "May")).toBe(true);
    expect(hoenn.forest_village.name).toBe("Oldale Town");
    expect(hoenn.gym_city.name).toBe("Rustboro City");
    expect(hoenn.gym_city.buildings.some((b) => b.style === "devon_hq")).toBe(true);

    // 4. Sinnoh — Twinleaf Town, Sandgem Town, Oreburgh City
    const sinnoh = byId("sinnoh");
    expect(sinnoh.starter_town.name).toBe("Twinleaf Town");
    expect(sinnoh.starter_town.subtitle).toBe("Fresh and Free!");
    expect(sinnoh.starter_town.buildings.every((b) => b.style === "sinnoh_house")).toBe(true);
    expect(sinnoh.starter_town.buildings.some((b) => b.id === "barry_house" && b.targetZoneId === "barry_house_interior")).toBe(true);
    expect(sinnoh.barry_house_interior).toBeDefined();
    expect(sinnoh.starter_town.waterPonds.length).toBe(1);
    expect(sinnoh.forest_village.name).toBe("Sandgem Town");
    expect(sinnoh.forest_village.buildings.some((b) => b.label === "ROWAN'S LAB")).toBe(true);
    expect(sinnoh.forest_village.terrainZones?.some((t) => t.kind === "sand")).toBe(true);
    expect(sinnoh.gym_city.name).toBe("Oreburgh City");
    expect(sinnoh.gym_city.terrainZones?.some((t) => t.kind === "rail_track")).toBe(true);
    expect(sinnoh.gym_city.landmarks?.some((l) => l.kind === "mine_cart")).toBe(true);

    // 5. Unova — Nuvema Town, Accumula Town, Striaton City
    const unova = byId("unova");
    expect(unova.starter_town.name).toBe("Nuvema Town");
    expect(unova.starter_town.subtitle).toBe("The Start of Something Big!");
    expect(unova.starter_town.buildings.some((b) => b.style === "unova_lab" && b.label === "JUNIPER'S LAB")).toBe(true);
    expect(unova.starter_town.terrainZones?.some((t) => t.kind === "dock")).toBe(true);
    expect(unova.starter_town.landmarks?.some((l) => l.kind === "pier_post")).toBe(true);
    expect(unova.starter_town.npcs.some((n) => n.name === "Cheren")).toBe(true);
    expect(unova.starter_town.npcs.some((n) => n.name === "Bianca")).toBe(true);
    expect(unova.forest_village.name).toBe("Accumula Town");
    expect(unova.gym_city.name).toBe("Striaton City");
    expect(unova.gym_city.buildings.some((b) => b.label === "FENNEL'S DREAM LAB")).toBe(true);

    // 6. Kalos — Vaniville Town, Aquacorde Town, Santalune City
    const kalos = byId("kalos");
    expect(kalos.starter_town.name).toBe("Vaniville Town");
    expect(kalos.starter_town.subtitle).toContain("flower is about to bloom");
    expect(kalos.starter_town.buildings.every((b) => b.style === "kalos_townhouse")).toBe(true);
    expect(kalos.starter_town.landmarks?.some((l) => l.kind === "rhyhorn_paddock")).toBe(true);
    expect(kalos.starter_town.terrainZones?.some((t) => t.kind === "cobble")).toBe(true);
    expect(kalos.starter_town.npcs.some((n) => n.name === "Shauna")).toBe(true);
    expect(kalos.forest_village.name).toBe("Aquacorde Town");
    expect(kalos.forest_village.terrainZones?.some((t) => t.kind === "bridge")).toBe(true);
    expect(kalos.forest_village.landmarks?.some((l) => l.kind === "fountain")).toBe(true);
    expect(kalos.gym_city.name).toBe("Santalune City");
    expect(kalos.gym_city.landmarks?.some((l) => l.kind === "fountain")).toBe(true);

    // 7. Alola — Iki Town, Hau'oli City, Melemele Trial Plaza
    const alola = byId("alola");
    expect(alola.starter_town.name).toBe("Iki Town");
    expect(alola.starter_town.subtitle).toContain("give thanks to Pokémon");
    expect(alola.starter_town.treeStyle).toBe("palm");
    expect(alola.starter_town.terrainZones?.some((t) => t.kind === "wood_stage")).toBe(true);
    expect(alola.starter_town.landmarks?.filter((l) => l.kind === "tiki_torch").length).toBe(4);
    expect(alola.starter_town.exits.some((e) => e.direction === "south" && e.targetZoneId === "route_1")).toBe(true);
    expect(alola.route_1.exits.some((e) => e.direction === "north" && e.targetZoneId === "starter_town")).toBe(true);
    expect(alola.route_1.exits.some((e) => e.direction === "south" && e.targetZoneId === "forest_village")).toBe(true);
    expect(alola.forest_village.name).toBe("Hau'oli City");
    expect(alola.forest_village.exits.some((e) => e.direction === "north" && e.targetZoneId === "route_1")).toBe(true);
    expect(alola.gym_city.name).toBe("Melemele Trial Plaza");

    // 8. Galar — Postwick, Wedgehurst, Turffield
    const galar = byId("galar");
    expect(galar.starter_town.name).toBe("Postwick");
    expect(galar.starter_town.buildings.every((b) => b.style === "galar_cottage")).toBe(true);
    expect(galar.starter_town.buildings.some((b) => b.id === "hop_leon_manor" && b.targetZoneId === "hop_leon_interior")).toBe(true);
    expect(galar.hop_leon_interior).toBeDefined();
    expect(galar.starter_town.terrainZones?.some((t) => t.kind === "battle_court")).toBe(true);
    expect(galar.starter_town.landmarks?.some((l) => l.kind === "wooloo_pasture")).toBe(true);
    expect(galar.starter_town.landmarks?.some((l) => l.kind === "archway" && l.label === "Slumbering Weald")).toBe(true);
    expect(galar.forest_village.name).toBe("Wedgehurst");
    expect(galar.forest_village.buildings.some((b) => b.style === "train_station")).toBe(true);
    expect(galar.forest_village.terrainZones?.some((t) => t.kind === "rail_track")).toBe(true);
    expect(galar.gym_city.name).toBe("Turffield");
    expect(galar.gym_city.terrainZones?.some((t) => t.kind === "geoglyph")).toBe(true);
    expect(galar.gym_city.buildings.some((b) => b.style === "galar_stadium")).toBe(true);

    // 9. Paldea — Cabo Poco, Los Platos, Cortondo
    const paldea = byId("paldea");
    expect(paldea.starter_town.name).toBe("Cabo Poco");
    expect(paldea.starter_town.treeStyle).toBe("olive");
    expect(paldea.starter_town.buildings.some((b) => b.style === "paldea_villa" && b.label === "NEMONA'S VILLA")).toBe(true);
    expect(paldea.starter_town.buildings.some((b) => b.style === "paldea_lighthouse")).toBe(true);
    expect(paldea.starter_town.terrainZones?.some((t) => t.kind === "battle_court")).toBe(true);
    expect(paldea.starter_town.terrainZones?.some((t) => t.kind === "sand")).toBe(true);
    expect(paldea.starter_town.npcs.some((n) => n.name === "Nemona")).toBe(true);
    expect(paldea.forest_village.name).toBe("Los Platos");
    expect(paldea.gym_city.name).toBe("Cortondo");
    expect(paldea.gym_city.terrainZones?.some((t) => t.kind === "olive_field")).toBe(true);
    expect(paldea.gym_city.landmarks?.some((l) => l.kind === "giant_olive")).toBe(true);
  });

  it("keeps every exit and building door target strictly within target zone bounds across all 9 regions", () => {
    for (const region of REGION_LIST) {
      const zones = getRegionZones(region);
      for (const zone of Object.values(zones)) {
        for (const exit of zone.exits) {
          const target = zones[exit.targetZoneId];
          expect(exit.targetX, `${region.id}.${zone.id} -> ${exit.targetZoneId} X`).toBeGreaterThanOrEqual(0);
          expect(exit.targetX, `${region.id}.${zone.id} -> ${exit.targetZoneId} X`).toBeLessThanOrEqual(target.width);
          expect(exit.targetY, `${region.id}.${zone.id} -> ${exit.targetZoneId} Y`).toBeGreaterThanOrEqual(0);
          expect(exit.targetY, `${region.id}.${zone.id} -> ${exit.targetZoneId} Y`).toBeLessThanOrEqual(target.height);
        }
        for (const b of zone.buildings) {
          const target = zones[b.targetZoneId];
          expect(b.targetX, `${region.id}.${zone.id}.${b.id} X`).toBeGreaterThanOrEqual(0);
          expect(b.targetX, `${region.id}.${zone.id}.${b.id} X`).toBeLessThanOrEqual(target.width);
          expect(b.targetY, `${region.id}.${zone.id}.${b.id} Y`).toBeGreaterThanOrEqual(0);
          expect(b.targetY, `${region.id}.${zone.id}.${b.id} Y`).toBeLessThanOrEqual(target.height);
        }
      }
    }
  });
});

