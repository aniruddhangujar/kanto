import { WorldZone } from "@/data/worldMaps";
import { KANTO_ENCOUNTERS } from "./kantoEncounters";
import { KANTO_BOSS_TRAINERS } from "./kantoTrainers";

function makeCaveZone(config: {
  id: string;
  name: string;
  subtitle: string;
  mapCoords?: { x: number; y: number };
  regionGroup?: WorldZone["regionGroup"];
  canonSource?: WorldZone["canonSource"];
  isDarkCave?: boolean;
  exits: WorldZone["exits"];
  npcs?: WorldZone["npcs"];
  obstacles?: WorldZone["obstacles"];
  staticEncounters?: WorldZone["staticEncounters"];
  dynamaxDens?: WorldZone["dynamaxDens"];
  treasures?: WorldZone["treasures"];
  groundColor?: number;
  pathColor?: number;
  biome?: WorldZone["biome"];
  hasWater?: boolean;
}): WorldZone {
  const enc = KANTO_ENCOUNTERS[config.id];
  return {
    id: config.id,
    name: config.name,
    subtitle: config.subtitle,
    type: config.biome === "forest" ? "route" : "cave",
    biome: config.biome || "cave",
    canonSource: config.canonSource || "frlg",
    regionGroup: config.regionGroup || "kanto_main",
    mapCoords: config.mapCoords,
    isDarkCave: config.isDarkCave,
    sourceRef: enc?.sourceRef || "https://bulbapedia.bulbagarden.net/wiki/Category:Kanto_locations",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 630 },
    groundColor: config.groundColor ?? 0x334155,
    pathColor: config.pathColor ?? 0x475569,
    skyColor: 0x0f172a,
    roamingCount: enc?.walk ? 6 : 0,
    exits: config.exits,
    buildings: [],
    tallGrass: enc?.walk
      ? [
          { x: 185, y: 155, w: 235, h: 165 },
          { x: 695, y: 425, w: 235, h: 165 },
        ]
      : [],
    waterPonds: config.hasWater ? [{ x: 745, y: 155, w: 195, h: 120 }] : [],
    trees: config.biome === "forest"
      ? [
          { x: 70, y: 80 }, { x: 150, y: 80 }, { x: 965, y: 80 }, { x: 1045, y: 165 },
          { x: 75, y: 360 }, { x: 1045, y: 380 }, { x: 110, y: 655 }, { x: 985, y: 655 },
        ]
      : [],
    rocks: config.biome === "forest"
      ? []
      : [
          { x: 155, y: 125 }, { x: 965, y: 135 }, { x: 175, y: 625 }, { x: 945, y: 635 },
          { x: 430, y: 465 }, { x: 695, y: 320 },
        ],
    obstacles: config.obstacles || [],
    staticEncounters: config.staticEncounters || [],
    dynamaxDens: config.dynamaxDens || [],
    treasures: config.treasures || [],
    npcs: config.npcs || [],
    wildTable: enc?.walk,
    surfTable: enc?.surf,
    fishingTables: enc?.old_rod || enc?.good_rod || enc?.super_rod
      ? { old_rod: enc.old_rod, good_rod: enc.good_rod, super_rod: enc.super_rod }
      : undefined,
    rockSmashTable: enc?.rock_smash,
  };
}

export function buildKantoDungeonsAndSeviiZones(): Record<string, WorldZone> {
  const zones: Record<string, WorldZone> = {};

  // =========================================================================
  // A. MULTI-FLOOR KANTO DUNGEONS (FRLG CANON)
  // =========================================================================

  // 1. Viridian Forest
  zones.viridian_forest = makeCaveZone({
    id: "viridian_forest",
    name: "Viridian Forest",
    subtitle: "Lush bug-catcher maze — Home to wild Pikachu & the hidden Manga Forest Shrine!",
    mapCoords: { x: 20, y: 37 },
    biome: "forest",
    groundColor: 0x1b4332,
    pathColor: 0xb7a97e,
    exits: [
      {
        id: "vf_to_r2_south",
        label: "South → Route 2 (Viridian Side)",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "route_2",
        targetX: 115,
        targetY: 530,
        direction: "south",
      },
      {
        id: "vf_to_pewter_r2",
        label: "North → Route 2 (Pewter Side)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_2",
        targetX: 115,
        targetY: 150,
        direction: "north",
      },
      {
        id: "vf_to_manga_shrine",
        label: "West Grove → Viridian Forest Shrine [Manga]",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "manga_viridian_shrine",
        targetX: 990,
        targetY: 380,
        direction: "west",
      },
    ],
    treasures: [
      { id: "vf_antidote", x: 910, y: 210, label: "Found Antidote!", itemId: "antidote" },
      { id: "vf_pokeball", x: 185, y: 580, label: "Found Poké Ball!", itemId: "poke-ball" },
    ],
    npcs: [
      {
        id: "vf_bug_sammy",
        name: "Bug Catcher Sammy",
        role: "Viridian Forest Trainer",
        spriteKey: "youngster",
        x: 560,
        y: 355,
        shirtColor: 0x65a30d,
        hairColor: 0x78350f,
        action: {
          type: "trainer",
          team: [{ dexId: 13, level: 9, moves: ["poison_sting", "string_shot"] }],
          prizeMoney: 140,
          defeatedText: "Sammy: \"Keep an eye out—rare Pikachu hide in the tall grass here!\"",
          facing: "left",
          sightRange: 120,
        },
      },
    ],
  });

  // 2. Mt. Moon (1F / B1F / B2F)
  zones.mt_moon_1f = makeCaveZone({
    id: "mt_moon_1f",
    name: "Mt. Moon — 1F",
    subtitle: "Moon Stone Cavern — Zubat, Geodude, Clefairy & Team Rocket Scouts!",
    mapCoords: { x: 40, y: 26 },
    exits: [
      {
        id: "mtmoon1_to_r3",
        label: "West Exit → Route 3",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "route_3",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "mtmoon1_to_b1f",
        label: "East Ladder → Mt. Moon B1F",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "mt_moon_b1f",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    treasures: [
      { id: "mtmoon_moonstone_1", x: 880, y: 150, label: "Found Moon Stone!", itemId: "moon-stone" },
    ],
    npcs: [
      {
        id: "mtmoon_hiker_marcos",
        name: "Hiker Marcos",
        role: "Spelunker",
        spriteKey: "hiker",
        x: 520,
        y: 350,
        shirtColor: 0xb45309,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: [
            { dexId: 74, level: 10, moves: ["tackle", "defense_curl", "rock_throw"] },
            { dexId: 95, level: 10, moves: ["tackle", "bind", "harden"] },
          ],
          prizeMoney: 360,
          defeatedText: "Hiker Marcos: \"Team Rocket is searching B2F for ancient Fossils!\"",
        },
      },
    ],
  });

  zones.mt_moon_b1f = makeCaveZone({
    id: "mt_moon_b1f",
    name: "Mt. Moon — B1F",
    subtitle: "Paras-filled Subterranean Tunnel connecting 1F & B2F",
    exits: [
      {
        id: "mtmoonb1_to_1f",
        label: "West Ladder → Mt. Moon 1F",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "mt_moon_1f",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "mtmoonb1_to_b2f",
        label: "East Ladder → Mt. Moon B2F",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "mt_moon_b2f",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    dynamaxDens: [
      {
        id: "kanto_den_mtmoon",
        x: 560,
        y: 165,
        bossDexId: 36,
        bossName: "Clefable",
        bossLevel: 26,
        stars: 3,
        rareBeam: false,
      },
    ],
  });

  zones.mt_moon_b2f = makeCaveZone({
    id: "mt_moon_b2f",
    name: "Mt. Moon — B2F (Fossil Chamber)",
    subtitle: "Defeat Super Nerd Miguel & Team Rocket to claim Helix or Dome Fossil!",
    exits: [
      {
        id: "mtmoonb2_to_b1f",
        label: "West Ladder → Mt. Moon B1F",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "mt_moon_b1f",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "mtmoonb2_to_r4",
        label: "East Exit → Route 4 (Cerulean)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "route_4",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    npcs: [
      {
        id: "mtmoon_rocket_grunt",
        name: "Team Rocket Grunt",
        role: "Fossil Thief",
        spriteKey: "grunt_kanto",
        x: 375,
        y: 350,
        shirtColor: 0x1e293b,
        hairColor: 0x475569,
        action: {
          type: "trainer",
          team: [
            { dexId: 19, level: 13, moves: ["tackle", "quick_attack", "hyper_fang"] },
            { dexId: 41, level: 13, moves: ["bite", "supersonic", "wing_attack"] },
          ],
          prizeMoney: 420,
          defeatedText: "Grunt: \"Curse you! Team Rocket will find rarer Pokémon in Cerulean City!\"",
        },
      },
      {
        id: "super_nerd_miguel",
        name: "Super Nerd Miguel",
        role: "Fossil Guardian",
        spriteKey: "aide",
        x: 685,
        y: 350,
        shirtColor: 0x7c3aed,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: [
            { dexId: 88, level: 12, moves: ["pound", "sludge"] },
            { dexId: 100, level: 12, moves: ["tackle", "spark"] },
            { dexId: 109, level: 12, moves: ["tackle", "sludge", "smokescreen"] },
          ],
          prizeMoney: 380,
          defeatedText: "Miguel: \"Alright, we'll share! Pick up either the Helix Fossil or Dome Fossil right behind me!\"",
        },
      },
      {
        id: "helix_fossil_pedestal",
        name: "Helix Fossil",
        role: "Ancient Omanyte Fossil",
        spriteKey: "aide",
        x: 775,
        y: 235,
        shirtColor: 0x0ea5e9,
        hairColor: 0xbae6fd,
        action: {
          type: "story_event",
          title: "Obtained Helix Fossil!",
          text: "You carefully picked up the Helix Fossil! Bring it to Cinnabar Island's Pokémon Lab to revive Omanyte!",
          afterText: "You already collected the Helix Fossil.",
          setsFlag: "mt_moon_fossil_chosen",
          givesItem: "helix-fossil",
        },
      },
      {
        id: "dome_fossil_pedestal",
        name: "Dome Fossil",
        role: "Ancient Kabuto Fossil",
        spriteKey: "aide",
        x: 865,
        y: 235,
        shirtColor: 0xb45309,
        hairColor: 0xfde68a,
        action: {
          type: "story_event",
          title: "Obtained Dome Fossil!",
          text: "You carefully picked up the Dome Fossil! Bring it to Cinnabar Island's Pokémon Lab to revive Kabuto!",
          afterText: "You already collected the Dome Fossil.",
          setsFlag: "mt_moon_fossil_chosen",
          givesItem: "dome-fossil",
        },
      },
    ],
  });

  // 3. Diglett's Cave
  zones.digletts_cave = makeCaveZone({
    id: "digletts_cave",
    name: "Diglett's Cave",
    subtitle: "Tunnel carved by Diglett & Dugtrio connecting Route 11 ↔ Route 2 East!",
    mapCoords: { x: 40, y: 48 },
    groundColor: 0x451a03,
    pathColor: 0x78350f,
    exits: [
      {
        id: "diglett_to_r2",
        label: "West Exit → Route 2 East (HM05 Flash Aide)",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "route_2",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "diglett_to_r11",
        label: "East Exit → Route 11 (Vermilion)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "route_11",
        targetX: 310,
        targetY: 95,
        direction: "east",
      },
    ],
  });

  // 4. Rock Tunnel (1F / B1F — Dark Caves illuminated by HM05 Flash!)
  zones.rock_tunnel_1f = makeCaveZone({
    id: "rock_tunnel_1f",
    name: "Rock Tunnel — 1F",
    subtitle: "Pitch-black mountain tunnel — Use HM05 Flash to illuminate the cavern!",
    mapCoords: { x: 76, y: 36 },
    isDarkCave: true,
    exits: [
      {
        id: "rt1f_to_r10",
        label: "North Exit → Route 10",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_10",
        targetX: 560,
        targetY: 665,
        direction: "north",
      },
      {
        id: "rt1f_to_b1f",
        label: "South Ladder → Rock Tunnel B1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "rock_tunnel_b1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    obstacles: [
      { id: "rt1f_rocksmash", x: 840, y: 350, kind: "rock_smash", label: "Cracked Boulder", requiredHm: "Rock Smash" },
    ],
    npcs: [
      {
        id: "rt_hiker_lenny",
        name: "Hiker Lenny",
        role: "Rock Tunnel Trainer",
        spriteKey: "hiker",
        x: 560,
        y: 360,
        shirtColor: 0xb45309,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: [
            { dexId: 74, level: 19, moves: ["rock_throw", "magnitude", "defense_curl"] },
            { dexId: 66, level: 20, moves: ["karate_chop", "low_kick", "brick_break"] },
          ],
          prizeMoney: 680,
          defeatedText: "Hiker Lenny: \"Lavender Town lies right past B1F!\"",
        },
      },
    ],
  });

  zones.rock_tunnel_b1f = makeCaveZone({
    id: "rock_tunnel_b1f",
    name: "Rock Tunnel — B1F",
    subtitle: "Lower Cavern leading south to Lavender Town (Onix & Rock Slide Tutor!)",
    isDarkCave: true,
    exits: [
      {
        id: "rtb1f_to_1f",
        label: "North Ladder → Rock Tunnel 1F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "rock_tunnel_1f",
        targetX: 560,
        targetY: 665,
        direction: "north",
      },
      {
        id: "rtb1f_to_lavender",
        label: "South Exit → Lavender Town",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "lavender_town",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "rt_rock_slide_tutor",
        name: "Rock Slide Master",
        role: "Move Tutor",
        spriteKey: "hiker",
        x: 340,
        y: 380,
        shirtColor: 0x78716c,
        hairColor: 0x1e293b,
        action: {
          type: "story_event",
          title: "Rock Slide Tutor!",
          text: "Hiker: \"Awesome spelunking! I've taught your lead Pokémon Rock Slide!\"",
          afterText: "Hiker: \"Rock Slide is huge against Flying and Fire types!\"",
          tutorMoveId: "rock_slide",
        },
      },
    ],
  });

  // 5. Rocket Hideout (B1F / B4F — Under Celadon Game Corner)
  zones.rocket_hideout_b1f = makeCaveZone({
    id: "rocket_hideout_b1f",
    name: "Team Rocket Hideout — B1F",
    subtitle: "Secret Base beneath Celadon Game Corner — Defeat Grunts to reach Giovanni!",
    groundColor: 0x1e293b,
    pathColor: 0x475569,
    exits: [
      {
        id: "rhb1_to_gc",
        label: "South Stairs → Celadon Game Corner",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "celadon_game_corner",
        targetX: 400,
        targetY: 95,
        direction: "south",
      },
      {
        id: "rhb1_to_b4f",
        label: "North Elevator → Rocket Hideout B4F (Giovanni)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "rocket_hideout_b4f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "rh_grunt_1",
        name: "Team Rocket Grunt",
        role: "Hideout Guard",
        spriteKey: "grunt_kanto",
        x: 560,
        y: 375,
        shirtColor: 0x0f172a,
        hairColor: 0x475569,
        action: {
          type: "trainer",
          team: [
            { dexId: 20, level: 21, moves: ["hyper_fang", "quick_attack", "bite"] },
            { dexId: 109, level: 21, moves: ["sludge", "smokescreen", "tackle"] },
          ],
          prizeMoney: 680,
          defeatedText: "Grunt: \"Oops! I dropped the Lift Key—head north to B4F to face Boss Giovanni!\"",
        },
      },
    ],
  });

  const gioHideout = KANTO_BOSS_TRAINERS.giovanni_hideout;
  zones.rocket_hideout_b4f = makeCaveZone({
    id: "rocket_hideout_b4f",
    name: "Team Rocket Hideout — B4F (Boss Chamber)",
    subtitle: "Defeat Boss Giovanni to claim the Silph Scope for Pokémon Tower!",
    groundColor: 0x0f172a,
    pathColor: 0x334155,
    exits: [
      {
        id: "rhb4_to_b1f",
        label: "South Elevator → Rocket Hideout B1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "rocket_hideout_b1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "boss_giovanni_hideout",
        name: gioHideout.name,
        role: gioHideout.role,
        spriteKey: "villain_kanto",
        x: 560,
        y: 230,
        shirtColor: 0x0f172a,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: gioHideout.team,
          prizeMoney: gioHideout.prizeMoney,
          setsFlag: "silph_scope_obtained",
          givesItem: "silph-scope",
          defeatedText: gioHideout.defeatedText,
        },
      },
    ],
  });

  // 6. Pokémon Tower (1F / 3F / 5F / 7F)
  zones.pokemon_tower_1f = makeCaveZone({
    id: "pokemon_tower_1f",
    name: "Pokémon Tower — 1F",
    subtitle: "Lavender Town Memorial Spire — Ascend to rescue Mr. Fuji!",
    groundColor: 0x2e1065,
    pathColor: 0x5b21b6,
    exits: [
      {
        id: "pt1_to_lavender",
        label: "South Exit → Lavender Town",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "lavender_town",
        targetX: 855,
        targetY: 315,
        direction: "south",
      },
      {
        id: "pt1_to_3f",
        label: "North Stairs → Pokémon Tower 3F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_3f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "rival_blue_tower",
        name: "Rival Blue",
        role: "Tower Rival",
        spriteKey: "champion_kanto",
        x: 560,
        y: 365,
        shirtColor: 0x7c3aed,
        hairColor: 0x92400e,
        action: {
          type: "trainer",
          team: [
            { dexId: 17, level: 25, moves: ["wing_attack", "quick_attack", "feather_dance"] },
            { dexId: 130, level: 23, moves: ["bite", "dragon_rage", "thrash"] },
            { dexId: 58, level: 22, moves: ["ember", "bite", "take_down"] },
            { dexId: 64, level: 20, moves: ["psybeam", "recover"] },
          ],
          prizeMoney: 900,
          defeatedText: "Blue: \"Hey, what brings you to Pokémon Tower? You'll need a Silph Scope to see the ghosts upstairs!\"",
        },
      },
    ],
  });

  zones.pokemon_tower_3f = makeCaveZone({
    id: "pokemon_tower_3f",
    name: "Pokémon Tower — 3F",
    subtitle: "Misty spirit floor — Gastly, Haunter & Cubone!",
    groundColor: 0x2e1065,
    pathColor: 0x6d28d9,
    exits: [
      {
        id: "pt3_to_1f",
        label: "South Stairs → Pokémon Tower 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "pt3_to_5f",
        label: "North Stairs → Pokémon Tower 5F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_5f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.pokemon_tower_5f = makeCaveZone({
    id: "pokemon_tower_5f",
    name: "Pokémon Tower — 5F (Purified Zone)",
    subtitle: "Step into the sacred healing circle before facing the Ghost of Marowak on 7F!",
    groundColor: 0x2e1065,
    pathColor: 0x7c3aed,
    exits: [
      {
        id: "pt5_to_3f",
        label: "South Stairs → Pokémon Tower 3F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_3f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "pt5_to_7f",
        label: "North Stairs → Pokémon Tower 7F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_7f",
        targetX: 560,
        targetY: 660,
        direction: "north",
        requiredStoryFlag: "silph_scope_obtained",
        blockedMessage: "An unidentified Ghost blocks the stairs! Obtain the Silph Scope from Giovanni in Celadon's Rocket Hideout!",
      },
    ],
    npcs: [
      {
        id: "pt5_healer",
        name: "Purified Ward",
        role: "Sacred Healer",
        spriteKey: "nurse_joy",
        x: 560,
        y: 380,
        shirtColor: 0xa855f7,
        hairColor: 0xe2e8f0,
        action: { type: "heal" },
      },
    ],
  });

  zones.pokemon_tower_7f = makeCaveZone({
    id: "pokemon_tower_7f",
    name: "Pokémon Tower — 7F (Summit)",
    subtitle: "Calm the Spirit of Marowak & rescue Mr. Fuji from Team Rocket!",
    groundColor: 0x1e1b4b,
    pathColor: 0x8b5cf6,
    exits: [
      {
        id: "pt7_to_5f",
        label: "South Stairs → Pokémon Tower 5F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "pokemon_tower_5f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    staticEncounters: [
      {
        id: "ghost_marowak_tower",
        x: 560,
        y: 440,
        dexId: 105,
        name: "Restless Marowak",
        level: 30,
        moves: ["bonemerang", "headbutt", "leer", "thrash"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "The Silph Scope revealed the Ghost's true form—Cubone's mother, Marowak! Calm her spirit in battle!",
      },
    ],
    npcs: [
      {
        id: "pt7_rocket_boss_grunt",
        name: "Team Rocket Captain",
        role: "Tower Captor",
        spriteKey: "grunt_kanto",
        x: 560,
        y: 300,
        shirtColor: 0x0f172a,
        hairColor: 0x475569,
        action: {
          type: "trainer",
          team: [
            { dexId: 42, level: 25, moves: ["wing_attack", "bite", "confuse_ray"] },
            { dexId: 109, level: 25, moves: ["sludge", "smokescreen", "selfdestruct"] },
          ],
          prizeMoney: 950,
          defeatedText: "Rocket Captain: \"Tch! Fine, take the old man!\"",
        },
      },
      {
        id: "mr_fuji_tower",
        name: "Mr. Fuji",
        role: "Rescued Elder",
        spriteKey: "elder",
        x: 560,
        y: 165,
        shirtColor: 0x6d28d9,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "Mr. Fuji Rescued!",
          text: "Mr. Fuji: \"Thank you, brave Trainer! The mother Marowak's soul is now at peace. Take this Poké Flute right away—it will awaken the sleeping Snorlax on Routes 12 & 16!\"",
          afterText: "Mr. Fuji: \"You may always visit my house in Lavender Town!\"",
          setsFlag: "pokemon_tower_cleared",
          givesItem: "poke-flute",
        },
      },
    ],
  });

  // 7. Silph Co. (1F / 5F / 11F)
  zones.silph_co_1f = makeCaveZone({
    id: "silph_co_1f",
    name: "Silph Co. — 1F Lobby",
    subtitle: "Team Rocket has occupied Silph Co. HQ! Ascend to 5F for the Card Key & 11F for Giovanni!",
    groundColor: 0x334155,
    pathColor: 0x94a3b8,
    exits: [
      {
        id: "silph1_to_saffron",
        label: "South Doors → Saffron City",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "saffron_city",
        targetX: 560,
        targetY: 430,
        direction: "south",
      },
      {
        id: "silph1_to_5f",
        label: "North Elevator → Silph Co. 5F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "silph_co_5f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.silph_co_5f = makeCaveZone({
    id: "silph_co_5f",
    name: "Silph Co. — 5F & 7F Research Wing",
    subtitle: "Grab the Card Key, receive Gift Lapras (Lv. 25), and battle Rival Blue!",
    groundColor: 0x1e293b,
    pathColor: 0x64748b,
    exits: [
      {
        id: "silph5_to_1f",
        label: "South Elevator → Silph Co. 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "silph_co_1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "silph5_to_11f",
        label: "North Warp Pad → Silph Co. 11F (Boardroom)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "silph_co_11f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "silph_lapras_employee",
        name: "Silph Researcher",
        role: "Gift Lapras & Card Key",
        spriteKey: "aide",
        x: 270,
        y: 350,
        shirtColor: 0x0ea5e9,
        hairColor: 0x1e293b,
        action: {
          type: "story_event",
          title: "Received Lapras & Card Key!",
          text: "Researcher: \"Thank goodness you're here! Please take this rare Lapras (Lv. 25) to keep it safe from Team Rocket—it's also an amazing Surfing mount!\"",
          afterText: "Researcher: \"Lapras will carry you proudly across Kanto's seas!\"",
          givesItem: "card-key",
          givesPokemon: { dexId: 131, level: 25, moves: ["water_pulse", "ice_beam", "body_slam", "confuse_ray"] },
        },
      },
      {
        id: "rival_blue_silph",
        name: "Rival Blue",
        role: "Silph Co. Rival",
        spriteKey: "champion_kanto",
        x: 560,
        y: 345,
        shirtColor: 0x7c3aed,
        hairColor: 0x92400e,
        action: {
          type: "trainer",
          team: [
            { dexId: 18, level: 37, moves: ["wing_attack", "quick_attack", "feather_dance"] },
            { dexId: 58, level: 38, moves: ["flame_wheel", "take_down", "bite"] },
            { dexId: 102, level: 35, moves: ["confusion", "sleep_powder", "leech_seed"] },
            { dexId: 65, level: 35, moves: ["psychic", "recover", "reflect"] },
            { dexId: 9, level: 40, moves: ["surf", "bite", "withdraw", "ice_beam"] },
          ],
          prizeMoney: 1600,
          defeatedText: "Blue: \"Whoa—you're ready for Giovanni upstairs on 11F! Smell ya later!\"",
        },
      },
      {
        id: "silph_nurse_bed",
        name: "Rest Bed",
        role: "Full Recovery",
        spriteKey: "nurse_joy",
        x: 840,
        y: 350,
        shirtColor: 0xf43f5e,
        hairColor: 0xf472b6,
        action: { type: "heal" },
      },
    ],
  });

  const gioSilph = KANTO_BOSS_TRAINERS.giovanni_silph;
  zones.silph_co_11f = makeCaveZone({
    id: "silph_co_11f",
    name: "Silph Co. — 11F Executive Boardroom",
    subtitle: "Liberate Silph Co. from Boss Giovanni & claim the Master Ball!",
    groundColor: 0x0f172a,
    pathColor: 0x38bdf8,
    exits: [
      {
        id: "silph11_to_5f",
        label: "South Warp Pad → Silph Co. 5F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "silph_co_5f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "boss_giovanni_silph",
        name: gioSilph.name,
        role: gioSilph.role,
        spriteKey: "villain_kanto",
        x: 560,
        y: 355,
        shirtColor: 0x0f172a,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: gioSilph.team,
          prizeMoney: gioSilph.prizeMoney,
          setsFlag: "silph_co_liberated",
          defeatedText: gioSilph.defeatedText,
        },
      },
      {
        id: "silph_president",
        name: "Silph Co. President",
        role: "Master Ball Giver",
        spriteKey: "elder",
        x: 560,
        y: 165,
        shirtColor: 0x0284c7,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "Master Ball Obtained!",
          text: "President: \"Thank you for saving Silph Co. from Team Rocket! Please accept our secret prototype—the Master Ball! It catches any wild Pokémon without fail!\"",
          afterText: "President: \"Save that Master Ball for Mewtwo or a Legendary Bird!\"",
          requiredFlag: "silph_co_liberated",
          givesItem: "master-ball",
        },
      },
    ],
  });

  // 8. Safari Zone (Gate / Center / East / North / West)
  zones.safari_zone_gate = {
    id: "safari_zone_gate",
    name: "Kanto Safari Zone — Gate",
    subtitle: "Rare habitats: Chansey, Scyther, Pinsir, Tauros, Kangaskhan, Dratini + HM03 Surf & Gold Teeth!",
    type: "interior",
    interiorKind: "house",
    canonSource: "frlg",
    regionGroup: "kanto_main",
    width: 800,
    height: 560,
    defaultSpawn: { x: 400, y: 470 },
    groundColor: 0x14532d,
    pathColor: 0x86efac,
    skyColor: 0x052e16,
    exits: [
      {
        id: "szg_to_fuchsia",
        label: "South → Fuchsia City",
        rect: { x: 350, y: 518, w: 100, h: 42 },
        targetZoneId: "fuchsia_city",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "szg_to_center",
        label: "North → Safari Zone Center",
        rect: { x: 340, y: 0, w: 120, h: 42 },
        targetZoneId: "safari_zone_center",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    buildings: [],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [],
    npcs: [
      {
        id: "safari_attendant",
        name: "Safari Attendant",
        role: "Free Open-World Pass",
        spriteKey: "gym_guide",
        x: 270,
        y: 250,
        shirtColor: 0x16a34a,
        hairColor: 0x1e293b,
        action: {
          type: "dialogue",
          text: "Welcome to the Kanto Safari Zone! Explore Center, East, North, and West areas—reach the Secret House in Safari Zone West for HM03 Surf and the Warden's Gold Teeth!",
        },
      },
    ],
  };

  zones.safari_zone_center = makeCaveZone({
    id: "safari_zone_center",
    name: "Safari Zone — Center Area",
    subtitle: "Nidoran, Exeggcute, Rhyhorn, Chansey & Super Rod Dratini!",
    mapCoords: { x: 50, y: 68 },
    biome: "forest",
    groundColor: 0x166534,
    pathColor: 0xd6c79c,
    hasWater: true,
    exits: [
      {
        id: "szc_to_gate",
        label: "South → Safari Zone Gate",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "safari_zone_gate",
        targetX: 400,
        targetY: 95,
        direction: "south",
      },
      {
        id: "szc_to_east",
        label: "East → Safari Zone East (Area 1)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "safari_zone_east",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
      {
        id: "szc_to_north",
        label: "North → Safari Zone North (Area 2)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "safari_zone_north",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "szc_to_west",
        label: "West → Safari Zone West (Area 3 — HM03 Surf)",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "safari_zone_west",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
    ],
  });

  zones.safari_zone_east = makeCaveZone({
    id: "safari_zone_east",
    name: "Safari Zone — East Area (Area 1)",
    subtitle: "Scyther, Pinsir, Kangaskhan & Dratini Fishing Pond!",
    biome: "forest",
    groundColor: 0x15803d,
    pathColor: 0xd6c79c,
    hasWater: true,
    exits: [
      {
        id: "sze_to_center",
        label: "West → Safari Zone Center",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "safari_zone_center",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
      {
        id: "sze_to_north",
        label: "North → Safari Zone North",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "safari_zone_north",
        targetX: 980,
        targetY: 380,
        direction: "north",
      },
    ],
  });

  zones.safari_zone_north = makeCaveZone({
    id: "safari_zone_north",
    name: "Safari Zone — North Area (Area 2)",
    subtitle: "Tauros, Chansey, Scyther, Pinsir & 4★ Dynamax Den!",
    biome: "forest",
    groundColor: 0x15803d,
    pathColor: 0xd6c79c,
    exits: [
      {
        id: "szn_to_center",
        label: "South → Safari Zone Center",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "safari_zone_center",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "szn_to_west",
        label: "West → Safari Zone West (Secret House)",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "safari_zone_west",
        targetX: 560,
        targetY: 95,
        direction: "west",
      },
    ],
    dynamaxDens: [
      {
        id: "kanto_den_safari",
        x: 560,
        y: 165,
        bossDexId: 115,
        bossName: "Kangaskhan",
        bossLevel: 38,
        stars: 4,
        rareBeam: true,
      },
    ],
  });

  zones.safari_zone_west = makeCaveZone({
    id: "safari_zone_west",
    name: "Safari Zone — West Area (Secret House)",
    subtitle: "Claim HM03 Surf from the Secret House & find the Warden's Gold Teeth!",
    biome: "forest",
    groundColor: 0x14532d,
    pathColor: 0xd6c79c,
    exits: [
      {
        id: "szw_to_center",
        label: "East → Safari Zone Center",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "safari_zone_center",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
      {
        id: "szw_to_north",
        label: "North → Safari Zone North",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "safari_zone_north",
        targetX: 110,
        targetY: 380,
        direction: "north",
      },
    ],
    treasures: [
      { id: "safari_gold_teeth", x: 245, y: 565, label: "Found Warden's Gold Teeth!", itemId: "gold-teeth" },
    ],
    npcs: [
      {
        id: "safari_secret_house_npc",
        name: "Secret House Master",
        role: "HM03 Surf & HM08 Dive Giver",
        spriteKey: "elder",
        x: 245,
        y: 235,
        shirtColor: 0x0284c7,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "HM03 Surf & HM08 Dive Obtained!",
          text: "Secret House Master: \"Congratulations on finding the Secret House! You've won HM03 Surf—and a bonus Emerald HM08 Dive kit! Ride your Water Pokémon across Kanto's seas and dive into deep ocean trenches!\"",
          afterText: "Secret House Master: \"Don't forget to grab the Gold Teeth nearby for the Safari Warden!\"",
          setsFlag: "safari_surf_obtained",
          givesHm: "Surf",
          givesItem: "hm03-surf",
        },
      },
    ],
  });

  // 9. Power Plant (Zapdos Lv. 50!)
  zones.power_plant = makeCaveZone({
    id: "power_plant",
    name: "Kanto Power Plant",
    subtitle: "Abandoned Generator Facility — Home of Electabuzz & Legendary Zapdos (Lv. 50)!",
    mapCoords: { x: 82, y: 31 },
    groundColor: 0x1e293b,
    pathColor: 0xfacc15,
    exits: [
      {
        id: "pp_to_r10",
        label: "West Exit → Route 10",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "route_10",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
    ],
    staticEncounters: [
      {
        id: "legendary_zapdos",
        x: 840,
        y: 215,
        dexId: 145,
        name: "Zapdos",
        level: 50,
        moves: ["thunder_wave", "agility", "drill_peck", "thunder"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Gyaoo!! Crackling arcs of lightning surround the Legendary Thunder Bird — Zapdos!",
      },
      {
        id: "pp_electrode_1",
        x: 420,
        y: 240,
        dexId: 101,
        name: "Electrode",
        level: 34,
        moves: ["spark", "swift", "screech", "selfdestruct"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "That Poké Ball wasn't an item—it's a wild Electrode!",
      },
    ],
    treasures: [
      { id: "pp_tm25", x: 560, y: 580, label: "Found TM25 Thunder!", itemId: "tm25-thunder" },
    ],
  });

  // 10. Pokémon Mansion (1F / 2F / B1F — Secret Key!)
  zones.pokemon_mansion_1f = makeCaveZone({
    id: "pokemon_mansion_1f",
    name: "Pokémon Mansion — 1F",
    subtitle: "Burnt Research Ruins — Journals of Mew & Mewtwo!",
    mapCoords: { x: 24, y: 82 },
    groundColor: 0x3f2e2e,
    pathColor: 0x78716c,
    exits: [
      {
        id: "pm1_to_cinnabar",
        label: "South Exit → Cinnabar Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "cinnabar_island",
        targetX: 558,
        targetY: 285,
        direction: "south",
      },
      {
        id: "pm1_to_2f",
        label: "North Stairs → Pokémon Mansion 2F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "pokemon_mansion_2f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.pokemon_mansion_2f = makeCaveZone({
    id: "pokemon_mansion_2f",
    name: "Pokémon Mansion — 2F",
    subtitle: "Diary: July 5, Guyana — A new Pokémon was discovered deep in the jungle... Mew.",
    groundColor: 0x3f2e2e,
    pathColor: 0x78716c,
    exits: [
      {
        id: "pm2_to_1f",
        label: "South Stairs → Pokémon Mansion 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "pokemon_mansion_1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "pm2_to_b1f",
        label: "East Stairwell → Pokémon Mansion B1F (Secret Key)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "pokemon_mansion_b1f",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
  });

  zones.pokemon_mansion_b1f = makeCaveZone({
    id: "pokemon_mansion_b1f",
    name: "Pokémon Mansion — B1F",
    subtitle: "Diary: Feb. 6 — Mew gave birth. We named the newborn Mewtwo. Find the Secret Key!",
    groundColor: 0x292524,
    pathColor: 0x57534e,
    exits: [
      {
        id: "pmb1_to_2f",
        label: "West Stairs → Pokémon Mansion 2F",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "pokemon_mansion_2f",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
    ],
    treasures: [
      { id: "mansion_tm14", x: 840, y: 540, label: "Found TM14 Blizzard!", itemId: "tm14-blizzard" },
    ],
    npcs: [
      {
        id: "mansion_secret_key_table",
        name: "Secret Key Pedestal",
        role: "Cinnabar Gym Key",
        spriteKey: "aide",
        x: 845,
        y: 205,
        shirtColor: 0xf59e0b,
        hairColor: 0xfde047,
        action: {
          type: "story_event",
          title: "Secret Key Obtained!",
          text: "You found the Secret Key to Cinnabar Gym! Head back to Cinnabar Island to challenge Leader Blaine!",
          afterText: "You already hold the Secret Key for Cinnabar Gym.",
          setsFlag: "secret_key_found",
          givesItem: "secret-key",
        },
      },
    ],
  });

  // 11. Seafoam Islands (1F / B2F / B4F — Articuno Lv. 50!)
  zones.seafoam_islands_1f = makeCaveZone({
    id: "seafoam_islands_1f",
    name: "Seafoam Islands — 1F",
    subtitle: "Twin Glacial Sea Caverns off Route 20 — Push boulders with HM04 Strength!",
    mapCoords: { x: 37, y: 90 },
    groundColor: 0x0c4a6e,
    pathColor: 0x7dd3fc,
    exits: [
      {
        id: "sf1_to_r20",
        label: "South Exit → Route 20",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "route_20",
        targetX: 560,
        targetY: 225,
        direction: "south",
      },
      {
        id: "sf1_to_b2f",
        label: "North Ladder → Seafoam Islands B2F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "seafoam_islands_b2f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    obstacles: [
      { id: "sf_boulder_1", x: 560, y: 270, kind: "strength_boulder", label: "Heavy Ice Boulder", requiredHm: "Strength" },
    ],
  });

  zones.seafoam_islands_b2f = makeCaveZone({
    id: "seafoam_islands_b2f",
    name: "Seafoam Islands — B2F",
    subtitle: "Glacial Rapids & Dewgong Pool — Descend to B4F for Articuno!",
    groundColor: 0x0c4a6e,
    pathColor: 0x38bdf8,
    hasWater: true,
    exits: [
      {
        id: "sfb2_to_1f",
        label: "South Ladder → Seafoam Islands 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "seafoam_islands_1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "sfb2_to_b4f",
        label: "North Ladder → Seafoam Islands B4F (Articuno)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "seafoam_islands_b4f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.seafoam_islands_b4f = makeCaveZone({
    id: "seafoam_islands_b4f",
    name: "Seafoam Islands — B4F (Articuno Sanctuary)",
    subtitle: "Sub-zero cavern where the Legendary Freeze Bird Articuno roosts!",
    groundColor: 0x082f49,
    pathColor: 0xbae6fd,
    hasWater: true,
    exits: [
      {
        id: "sfb4_to_b2f",
        label: "South Ladder → Seafoam Islands B2F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "seafoam_islands_b2f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    staticEncounters: [
      {
        id: "legendary_articuno",
        x: 560,
        y: 215,
        dexId: 144,
        name: "Articuno",
        level: 50,
        moves: ["ice_beam", "agility", "blizzard", "mist".replace("mist", "haze")],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Gyaoo!! Shimmering ice crystals swirl around the Legendary Freeze Bird — Articuno!",
      },
    ],
  });

  // 12. Victory Road (1F = victory_road, 2F, 3F)
  zones.victory_road = makeCaveZone({
    id: "victory_road",
    name: "Kanto Victory Road — 1F",
    subtitle: "Final Gauntlet before Indigo Plateau — Strength Boulder Switches & 5★ Dynamax Den!",
    mapCoords: { x: 10, y: 31 },
    exits: [
      {
        id: "vr1_to_r23",
        label: "South Exit → Route 23",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "route_23",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "vr1_to_2f",
        label: "North Ladder → Victory Road 2F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "victory_road_2f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    obstacles: [
      { id: "vr1_boulder", x: 560, y: 260, kind: "strength_boulder", label: "Victory Road Switch Boulder", requiredHm: "Strength" },
    ],
    dynamaxDens: [
      {
        id: "kanto_den_victory",
        x: 880,
        y: 165,
        bossDexId: 6,
        bossName: "Charizard",
        bossLevel: 50,
        stars: 5,
        rareBeam: true,
      },
    ],
    npcs: [
      {
        id: "vr_cooltrainer_naomi",
        name: "Cooltrainer Naomi",
        role: "Victory Road Elite",
        spriteKey: "ace_trainer",
        x: 420,
        y: 380,
        shirtColor: 0x7c3aed,
        hairColor: 0xf43f5e,
        action: {
          type: "trainer",
          team: [
            { dexId: 53, level: 44, moves: ["slash", "bite", "screech"] },
            { dexId: 38, level: 44, moves: ["flamethrower", "confuse_ray", "quick_attack"] },
            { dexId: 78, level: 45, moves: ["fire_blast", "stomp", "bounce"] },
          ],
          prizeMoney: 1900,
          defeatedText: "Naomi: \"Only Trainers with all 8 Badges can conquer Victory Road!\"",
        },
      },
    ],
  });

  zones.victory_road_2f = makeCaveZone({
    id: "victory_road_2f",
    name: "Kanto Victory Road — 2F",
    subtitle: "Middle Cavern — Elite Trainers & Double-Edge Tutor!",
    exits: [
      {
        id: "vr2_to_1f",
        label: "South Ladder → Victory Road 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "victory_road",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "vr2_to_3f",
        label: "North Ladder → Victory Road 3F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "victory_road_3f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "vr2_juggler_gregory",
        name: "Black Belt Daisuke",
        role: "Victory Road Master",
        spriteKey: "hiker",
        x: 560,
        y: 360,
        shirtColor: 0xdc2626,
        hairColor: 0x0f172a,
        action: {
          type: "trainer",
          team: [
            { dexId: 67, level: 44, moves: ["cross_chop", "submission", "bulk_up"] },
            { dexId: 68, level: 46, moves: ["cross_chop", "earthquake", "rock_slide"] },
          ],
          prizeMoney: 2100,
          defeatedText: "Daisuke: \"One more floor and you'll emerge at Indigo Plateau!\"",
        },
      },
    ],
  });

  zones.victory_road_3f = makeCaveZone({
    id: "victory_road_3f",
    name: "Kanto Victory Road — 3F",
    subtitle: "Final Summit Exit straight to Indigo Plateau!",
    exits: [
      {
        id: "vr3_to_2f",
        label: "South Ladder → Victory Road 2F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "victory_road_2f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "vr3_to_indigo",
        label: "North Summit → Indigo Plateau (Pokémon League)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "indigo_plateau",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  // 13. Cerulean Cave (1F / 2F / B1F — Mewtwo Lv. 70!)
  zones.cerulean_cave_1f = makeCaveZone({
    id: "cerulean_cave_1f",
    name: "Cerulean Cave — 1F",
    subtitle: "Post-Champion Sanctuary — Lv. 46–60 Wild Pokémon & Psychic Echoes!",
    mapCoords: { x: 50, y: 21 },
    groundColor: 0x1e1b4b,
    pathColor: 0x6366f1,
    hasWater: true,
    exits: [
      {
        id: "cc1_to_cerulean",
        label: "South Exit → Cerulean City",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "cerulean_city",
        targetX: 115,
        targetY: 135,
        direction: "south",
      },
      {
        id: "cc1_to_2f",
        label: "North Ladder → Cerulean Cave 2F",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "cerulean_cave_2f",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.cerulean_cave_2f = makeCaveZone({
    id: "cerulean_cave_2f",
    name: "Cerulean Cave — 2F",
    subtitle: "Crystalline Chamber — Rhydon, Magneton, Wobbuffet & path to B1F!",
    groundColor: 0x1e1b4b,
    pathColor: 0x818cf8,
    exits: [
      {
        id: "cc2_to_1f",
        label: "South Ladder → Cerulean Cave 1F",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "cerulean_cave_1f",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "cc2_to_b1f",
        label: "East Ladder → Cerulean Cave B1F (Mewtwo)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "cerulean_cave_b1f",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
  });

  zones.cerulean_cave_b1f = makeCaveZone({
    id: "cerulean_cave_b1f",
    name: "Cerulean Cave — B1F (Mewtwo's Sanctum)",
    subtitle: "The deepest cavern in Kanto — Challenge the Genetic Pokémon Mewtwo (Lv. 70)!",
    groundColor: 0x0f172a,
    pathColor: 0xa855f7,
    hasWater: true,
    exits: [
      {
        id: "ccb1_to_2f",
        label: "West Ladder → Cerulean Cave 2F",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "cerulean_cave_2f",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
    ],
    staticEncounters: [
      {
        id: "legendary_mewtwo",
        x: 840,
        y: 220,
        dexId: 150,
        name: "Mewtwo",
        level: 70,
        moves: ["psychic", "swift", "recover", "safeguard"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Mew!! A staggering psychic aura shakes the cavern — Mewtwo (Lv. 70) stands before you!",
      },
    ],
  });

  // =========================================================================
  // B. ALL 7 SEVII ISLANDS + NAVEL ROCK & BIRTH ISLAND (FRLG CANON)
  // =========================================================================

  // 1. One Island (Knot Island) + Kindle Road + Mt. Ember (Moltres + Ruby)
  zones.sevii_one_island = {
    id: "sevii_one_island",
    name: "One Island (Knot Island)",
    subtitle: "Pokémon Network Center (Celio & Bill) — North to Kindle Road, Ember Spa & Mt. Ember!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 18, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/One_Island_(town)",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 460 },
    groundColor: 0x15803d,
    pathColor: 0xfde68a,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "one_to_kindle",
        label: "North → Kindle Road (Ember Spa & Mt. Ember)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_kindle_road",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "one_to_vermilion",
        label: "South Dock → Return to Vermilion City",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "vermilion_city",
        targetX: 745,
        targetY: 560,
        direction: "south",
      },
    ],
    buildings: [
      {
        id: "one_pc_bldg",
        label: "NETWORK CENTER",
        x: 455,
        y: 165,
        w: 215,
        h: 130,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 542, y: 270, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [{ x: 120, y: 540, w: 320, h: 120 }],
    trees: [{ x: 75, y: 90 }, { x: 1035, y: 90 }, { x: 1035, y: 635 }],
    rocks: [],
    npcs: [
      {
        id: "celio_one_island",
        name: "Celio",
        role: "Network Machine Engineer",
        spriteKey: "aide",
        x: 560,
        y: 355,
        shirtColor: 0x0ea5e9,
        hairColor: 0x1e293b,
        action: {
          type: "story_event",
          title: "Sevii Network Machine (Ruby & Sapphire)",
          text: "Celio: \"If you bring me the Ruby from Mt. Ember and the Sapphire from Five Island's Rocket Warehouse, I'll upgrade your Tri-Pass to the Rainbow Pass and link Kanto to all 9 regions!\"",
          afterText: "Celio: \"The Network Machine is fully linked! Take the Rainbow Pass and explore all 7 Sevii Islands, Navel Rock, and Birth Island!\"",
          requiredItem: "ruby",
          setsFlag: "rainbow_pass_obtained",
          givesItem: "rainbow-pass",
        },
      },
      {
        id: "one_island_ferry",
        name: "Seagallop Captain",
        role: "Island Hopping Ferry",
        spriteKey: "swimmer",
        x: 735,
        y: 590,
        shirtColor: 0x0284c7,
        hairColor: 0x1e293b,
        action: {
          type: "story_event",
          title: "Seagallop Ferry",
          text: "Where would you like to sail?",
          ferryDestinations: [
            { zoneId: "vermilion_city", label: "Vermilion City (Kanto)" },
            { zoneId: "sevii_two_island", label: "Two Island" },
            { zoneId: "sevii_three_island", label: "Three Island" },
            { zoneId: "sevii_four_island", label: "Four Island" },
            { zoneId: "sevii_five_island", label: "Five Island" },
            { zoneId: "sevii_six_island", label: "Six Island" },
            { zoneId: "sevii_seven_island", label: "Seven Island" },
          ],
        },
      },
    ],
  };

  zones.sevii_kindle_road = makeCaveZone({
    id: "sevii_kindle_road",
    name: "Kindle Road & Ember Spa",
    subtitle: "Hot springs heal your team + Old Man gifts HM06 Rock Smash!",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 22, y: 90 },
    biome: "forest",
    groundColor: 0x92400e,
    pathColor: 0xfde68a,
    hasWater: true,
    exits: [
      {
        id: "kindle_to_one",
        label: "South → One Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_one_island",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "kindle_to_mt_ember",
        label: "North → Mt. Ember (Moltres & Ruby)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_mt_ember",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "ember_spa_rock_smash",
        name: "Ember Spa Elder",
        role: "HM06 Rock Smash & Hot Spring",
        spriteKey: "elder",
        x: 825,
        y: 350,
        shirtColor: 0xd97706,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "Ember Spa Healing & HM06 Rock Smash!",
          text: "Elder: \"Soak in Ember Spa's soothing hot spring! Your team is fully healed—and take HM06 Rock Smash to smash cracked boulders on Mt. Ember!\"",
          afterText: "Elder: \"Your party feels refreshed from the Ember Spa hot springs!\"",
          givesHm: "Rock Smash",
          givesItem: "hm06-rock-smash",
          healsParty: true,
        },
      },
    ],
  });

  zones.sevii_mt_ember = makeCaveZone({
    id: "sevii_mt_ember",
    name: "Mt. Ember — Volcanic Summit & Ruby Cave",
    subtitle: "Challenge Legendary Moltres (Lv. 50) & claim the Ruby for Celio!",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 22, y: 86 },
    groundColor: 0x7f1d1d,
    pathColor: 0xf97316,
    exits: [
      {
        id: "mte_to_kindle",
        label: "South → Kindle Road",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_kindle_road",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    obstacles: [
      { id: "mte_rock_1", x: 350, y: 310, kind: "rock_smash", label: "Volcanic Rock", requiredHm: "Rock Smash" },
      { id: "mte_boulder_1", x: 560, y: 310, kind: "strength_boulder", label: "Magma Boulder", requiredHm: "Strength" },
    ],
    staticEncounters: [
      {
        id: "legendary_moltres",
        x: 560,
        y: 185,
        dexId: 146,
        name: "Moltres",
        level: 50,
        moves: ["fire_spin", "agility", "flamethrower", "fire_blast"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Gyaoo!! Blazing wings erupt atop Mt. Ember — Legendary Moltres (Lv. 50) descends!",
      },
    ],
    npcs: [
      {
        id: "mt_ember_ruby_pedestal",
        name: "Ruby Pedestal",
        role: "Sevii Ruby Plate",
        spriteKey: "aide",
        x: 860,
        y: 260,
        shirtColor: 0xdc2626,
        hairColor: 0xfca5a5,
        action: {
          type: "story_event",
          title: "Found the Ruby!",
          text: "You claimed the glowing Ruby from Mt. Ember's inner chamber! Deliver it to Celio on One Island!",
          afterText: "You already claimed the Ruby from Mt. Ember.",
          givesItem: "ruby",
        },
      },
    ],
  });

  // 2. Two Island (Boon Island) + Cape Brink
  zones.sevii_two_island = {
    id: "sevii_two_island",
    name: "Two Island & Cape Brink",
    subtitle: "Joyful Game Corner & Ultimate Starter Move Tutor at Cape Brink!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 38, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Two_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 450 },
    groundColor: 0x16a34a,
    pathColor: 0xfde68a,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "two_to_one",
        label: "West Ferry → One Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_one_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "two_to_three",
        label: "East Ferry → Three Island",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_three_island",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    buildings: [
      {
        id: "two_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
      {
        id: "two_gc_bldg",
        label: "JOYFUL GAME CORNER",
        x: 755,
        y: 165,
        w: 195,
        h: 120,
        roofColor: 0x7c3aed,
        wallColor: 0xfef3c7,
        style: "game_corner",
        doorRect: { x: 832, y: 260, w: 40, h: 35 },
        targetZoneId: "daycare_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [{ x: 420, y: 550, w: 280, h: 120 }],
    trees: [{ x: 85, y: 90 }, { x: 1035, y: 90 }],
    rocks: [],
    npcs: [
      {
        id: "two_island_move_maniac",
        name: "Cape Brink Move Master",
        role: "Ultimate Tutor (Hyper Beam)",
        spriteKey: "elder",
        x: 560,
        y: 175,
        shirtColor: 0x7c3aed,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "Cape Brink Ultimate Move!",
          text: "Move Master: \"Your bond with your lead Pokémon is extraordinary! I've taught it Hyper Beam!\"",
          afterText: "Move Master: \"Unleash that ultimate power at the Pokémon League!\"",
          tutorMoveId: "hyper_beam",
        },
      },
    ],
  };

  // 3. Three Island (Kin Island) + Berry Forest
  zones.sevii_three_island = {
    id: "sevii_three_island",
    name: "Three Island (Kin Island)",
    subtitle: "Defend the island from the Kanto Biker Gang & rescue Lostelle in Berry Forest!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 54, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Three_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 450 },
    groundColor: 0x15803d,
    pathColor: 0xd6c79c,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "three_to_two",
        label: "West Ferry → Two Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_two_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "three_to_berry_forest",
        label: "North Bridge → Bond Bridge & Berry Forest",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_berry_forest",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "three_to_four",
        label: "East Ferry → Four Island (Floe Island)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_four_island",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    buildings: [
      {
        id: "three_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [],
    trees: [{ x: 85, y: 90 }, { x: 1035, y: 90 }],
    rocks: [],
    npcs: [
      {
        id: "three_island_biker_boss",
        name: "Biker Leader Paxton",
        role: "Kanto Biker Gang",
        spriteKey: "grunt_kanto",
        x: 560,
        y: 325,
        shirtColor: 0x0f172a,
        hairColor: 0xdc2626,
        action: {
          type: "trainer",
          team: [
            { dexId: 110, level: 39, moves: ["sludge_bomb", "smokescreen", "toxic"] },
            { dexId: 89, level: 39, moves: ["sludge_bomb", "acid_armor", "minimize"] },
          ],
          prizeMoney: 1650,
          defeatedText: "Paxton: \"Alright, we're revving out of Three Island! Go check Berry Forest north for Lostelle!\"",
        },
      },
    ],
  };

  zones.sevii_berry_forest = makeCaveZone({
    id: "sevii_berry_forest",
    name: "Berry Forest",
    subtitle: "Frightened Lostelle & wild Hypno (Lv. 30) — Rich Berry grove!",
    regionGroup: "sevii_1_3",
    mapCoords: { x: 54, y: 89 },
    biome: "forest",
    groundColor: 0x14532d,
    pathColor: 0xd6c79c,
    hasWater: true,
    exits: [
      {
        id: "bf_to_three",
        label: "South → Three Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_three_island",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    staticEncounters: [
      {
        id: "berry_forest_hypno",
        x: 560,
        y: 245,
        dexId: 97,
        name: "Hypno",
        level: 30,
        moves: ["hypnosis", "psybeam", "headbutt", "confusion"],
        canonSource: "frlg",
        oneTime: true,
        setsFlag: "sevii_lostelle_rescued",
        dialogue: "A wild Hypno frightened Lostelle in Berry Forest! Defeat or catch it to rescue her!",
      },
    ],
    treasures: [
      { id: "bf_lum_berry", x: 235, y: 205, label: "Found Lum Berry!", itemId: "lum-berry" },
    ],
  });

  // 4. Four Island (Floe Island) + Icefall Cave (HM07 Waterfall + Lorelei!)
  zones.sevii_four_island = {
    id: "sevii_four_island",
    name: "Four Island (Floe Island)",
    subtitle: "Lorelei's Hometown, Sevii Daycare & Icefall Cave (HM07 Waterfall)!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 70, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Four_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 450 },
    groundColor: 0x1e3a5f,
    pathColor: 0xbae6fd,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "four_to_three",
        label: "West Ferry → Three Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_three_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "four_to_icefall",
        label: "North Cave → Icefall Cave (HM07 Waterfall)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_icefall_cave",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "four_to_five",
        label: "East Ferry → Five Island (Chrono Island)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_five_island",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    buildings: [
      {
        id: "four_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
      {
        id: "four_daycare_bldg",
        label: "SEVII DAYCARE",
        x: 765,
        y: 165,
        w: 180,
        h: 118,
        roofColor: 0xea580c,
        wallColor: 0xfef3c7,
        style: "daycare",
        doorRect: { x: 835, y: 258, w: 40, h: 35 },
        targetZoneId: "daycare_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [{ x: 420, y: 550, w: 280, h: 120 }],
    trees: [],
    rocks: [{ x: 110, y: 520 }, { x: 990, y: 520 }],
    npcs: [
      {
        id: "four_island_togepi_man",
        name: "Water Labyrinth Elder",
        role: "Gift Togepi",
        spriteKey: "elder",
        x: 560,
        y: 350,
        shirtColor: 0xf472b6,
        hairColor: 0xe2e8f0,
        action: {
          type: "story_event",
          title: "Hatched Togepi Gift!",
          text: "Elder: \"Your heart is pure—please raise this newly hatched Togepi (Lv. 10) from the Sevii Water Labyrinth!\"",
          afterText: "Elder: \"Take good care of little Togepi!\"",
          givesPokemon: { dexId: 175, level: 10, moves: ["pound", "growl", "moonblast"] },
        },
      },
    ],
  };

  zones.sevii_icefall_cave = makeCaveZone({
    id: "sevii_icefall_cave",
    name: "Icefall Cave",
    subtitle: "Find HM07 Waterfall & help Elite Four Lorelei defeat Team Rocket!",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 70, y: 89 },
    groundColor: 0x0c4a6e,
    pathColor: 0x7dd3fc,
    hasWater: true,
    exits: [
      {
        id: "icefall_to_four",
        label: "South Exit → Four Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_four_island",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "icefall_lorelei_event",
        name: "Elite Four Lorelei",
        role: "HM07 Waterfall Giver",
        spriteKey: "lass",
        x: 560,
        y: 235,
        shirtColor: 0x38bdf8,
        hairColor: 0xdc2626,
        action: {
          type: "story_event",
          title: "HM07 Waterfall Obtained!",
          text: "Lorelei: \"Thank you for helping me chase Team Rocket out of Icefall Cave! Take HM07 Waterfall—and track their warehouse on Five Island to recover the stolen Sapphire!\"",
          afterText: "Lorelei: \"Now I can return to Indigo Plateau at full strength for our rematch!\"",
          setsFlag: "lorelei_icefall_cleared",
          givesHm: "Waterfall",
          givesItem: "hm07-waterfall",
        },
      },
    ],
  });

  // 5. Five Island (Chrono Island) + Meadow + Rocket Warehouse + Lost Cave + Coral Depths Dive
  zones.sevii_five_island = {
    id: "sevii_five_island",
    name: "Five Island (Chrono Island)",
    subtitle: "Gateway to Rocket Warehouse (Sapphire), Lost Cave & Sevii Coral Depths [Dive]!",
    type: "town",
    biome: "sea",
    canonSource: "frlg",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 80, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Five_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 430 },
    groundColor: 0x0e7490,
    pathColor: 0xfde68a,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "five_to_four",
        label: "West Ferry → Four Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_four_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "five_to_meadow",
        label: "South → Five Isle Meadow & Rocket Warehouse",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_five_isle_meadow",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "five_to_lost_cave",
        label: "North Sea → Resort Gorgeous & Lost Cave",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_lost_cave",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "five_to_six",
        label: "East Ferry → Six Island (Fortune Island)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_six_island",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    buildings: [
      {
        id: "five_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [{ x: 670, y: 420, w: 320, h: 200 }],
    diveSpots: [
      {
        id: "sevii_dive_five",
        x: 780,
        y: 485,
        w: 100,
        h: 74,
        targetZoneId: "sevii_coral_depths",
        targetX: 340,
        targetY: 380,
        label: "[Space / V] Dive to Sevii Coral Depths",
      },
    ],
    trees: [],
    rocks: [],
    npcs: [],
  };

  zones.sevii_five_isle_meadow = makeCaveZone({
    id: "sevii_five_isle_meadow",
    name: "Five Isle Meadow",
    subtitle: "Sentret, Hoppip & Team Rocket's Final Warehouse!",
    regionGroup: "sevii_4_7",
    biome: "forest",
    groundColor: 0x15803d,
    pathColor: 0xd6c79c,
    hasWater: true,
    exits: [
      {
        id: "fim_to_five",
        label: "North → Five Island",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_five_island",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "fim_to_warehouse",
        label: "South Door → Team Rocket Warehouse",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_rocket_warehouse",
        targetX: 560,
        targetY: 660,
        direction: "south",
      },
    ],
  });

  const adminGideon = KANTO_BOSS_TRAINERS.rocket_admin_warehouse;
  zones.sevii_rocket_warehouse = makeCaveZone({
    id: "sevii_rocket_warehouse",
    name: "Team Rocket Warehouse",
    subtitle: "Defeat Rocket Admin Gideon to recover the Sapphire for Celio!",
    regionGroup: "sevii_4_7",
    groundColor: 0x0f172a,
    pathColor: 0x475569,
    exits: [
      {
        id: "rw_to_meadow",
        label: "South Exit → Five Isle Meadow",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_five_isle_meadow",
        targetX: 560,
        targetY: 640,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "rocket_admin_gideon",
        name: adminGideon.name,
        role: adminGideon.role,
        spriteKey: "villain_kanto",
        x: 560,
        y: 230,
        shirtColor: 0x0f172a,
        hairColor: 0x38bdf8,
        action: {
          type: "trainer",
          team: adminGideon.team,
          prizeMoney: adminGideon.prizeMoney,
          setsFlag: "rocket_warehouse_cleared",
          givesItem: "sapphire",
          defeatedText: adminGideon.defeatedText,
        },
      },
    ],
  });

  zones.sevii_lost_cave = makeCaveZone({
    id: "sevii_lost_cave",
    name: "Lost Cave (Five Island)",
    subtitle: "Eerie maze haunted by Murkrow, Misdreavus & Haunter!",
    regionGroup: "sevii_4_7",
    groundColor: 0x2e1065,
    pathColor: 0x5b21b6,
    exits: [
      {
        id: "lc_to_five",
        label: "South Exit → Five Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_five_island",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    treasures: [
      { id: "lost_cave_lax_incense", x: 560, y: 210, label: "Found Rare Candy!", itemId: "rare-candy" },
    ],
  });

  // 6. Six Island (Fortune Island) + Pattern Bush + Ruin Valley
  zones.sevii_six_island = {
    id: "sevii_six_island",
    name: "Six Island (Fortune Island)",
    subtitle: "Water Path leading to Pattern Bush (Heracross) & Ruin Valley (Dotted Hole)!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 88, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Six_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 430 },
    groundColor: 0x166534,
    pathColor: 0xd6c79c,
    skyColor: 0x0c4a6e,
    exits: [
      {
        id: "six_to_five",
        label: "West Ferry → Five Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_five_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "six_to_pattern",
        label: "North → Pattern Bush (Heracross)",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_pattern_bush",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "six_to_ruin",
        label: "South → Ruin Valley & Dotted Hole",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_ruin_valley",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "six_to_seven",
        label: "East Ferry → Seven Island (Quest Island)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_seven_island",
        targetX: 110,
        targetY: 380,
        direction: "east",
      },
    ],
    buildings: [
      {
        id: "six_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [],
    trees: [{ x: 85, y: 90 }, { x: 1035, y: 90 }],
    rocks: [],
    npcs: [],
  };

  zones.sevii_pattern_bush = makeCaveZone({
    id: "sevii_pattern_bush",
    name: "Pattern Bush",
    subtitle: "Geometric forest teeming with Heracross, Ledyba & Spinarak!",
    regionGroup: "sevii_4_7",
    biome: "forest",
    groundColor: 0x15803d,
    pathColor: 0xd6c79c,
    exits: [
      {
        id: "pb_to_six",
        label: "South → Six Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_six_island",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
  });

  zones.sevii_ruin_valley = makeCaveZone({
    id: "sevii_ruin_valley",
    name: "Ruin Valley & Dotted Hole",
    subtitle: "Ancient Braille Door (Cut) where the Sapphire was discovered!",
    regionGroup: "sevii_4_7",
    biome: "forest",
    groundColor: 0x365314,
    pathColor: 0xa3e635,
    exits: [
      {
        id: "rv_to_six",
        label: "North → Six Island",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_six_island",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    treasures: [
      { id: "ruin_valley_sunstone", x: 560, y: 235, label: "Found Sun Stone!", itemId: "sun-stone" },
    ],
  });

  // 7. Seven Island (Quest Island) + Sevault Canyon + Tanoby Ruins + Navel Rock + Birth Island
  zones.sevii_seven_island = {
    id: "sevii_seven_island",
    name: "Seven Island (Quest Island)",
    subtitle: "Trainer Tower, Sevault Canyon (Larvitar), Tanoby Ruins & Mystery Ticket Ferry!",
    type: "town",
    biome: "town",
    canonSource: "frlg",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 95, y: 94 },
    flyable: true,
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Seven_Island",
    width: 1120,
    height: 760,
    defaultSpawn: { x: 560, y: 430 },
    groundColor: 0x334155,
    pathColor: 0xcbd5e1,
    skyColor: 0x0f172a,
    exits: [
      {
        id: "seven_to_six",
        label: "West Ferry → Six Island",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "sevii_six_island",
        targetX: 980,
        targetY: 380,
        direction: "west",
      },
      {
        id: "seven_to_canyon",
        label: "South → Sevault Canyon (Larvitar)",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_sevault_canyon",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
      {
        id: "seven_to_navel",
        label: "North Pier → Navel Rock (Lugia & Ho-Oh)",
        rect: { x: 250, y: 0, w: 160, h: 42 },
        targetZoneId: "sevii_navel_rock",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "seven_to_birth",
        label: "NE Pier → Birth Island (Deoxys)",
        rect: { x: 710, y: 0, w: 160, h: 42 },
        targetZoneId: "sevii_birth_island",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    buildings: [
      {
        id: "seven_pc_bldg",
        label: "POKÉ CENTER",
        x: 155,
        y: 165,
        w: 165,
        h: 118,
        roofColor: 0xe11d48,
        wallColor: 0xf8fafc,
        style: "pokecenter",
        doorRect: { x: 218, y: 258, w: 40, h: 35 },
        targetZoneId: "pokecenter_interior",
        targetX: 400,
        targetY: 480,
      },
    ],
    tallGrass: [],
    waterPonds: [],
    trees: [],
    rocks: [{ x: 110, y: 520 }, { x: 990, y: 520 }],
    npcs: [
      {
        id: "seven_trainer_tower_ace",
        name: "Trainer Tower Master",
        role: "Lv. 65 Challenge",
        spriteKey: "ace_trainer",
        x: 785,
        y: 265,
        shirtColor: 0x7c3aed,
        hairColor: 0xfacc15,
        action: {
          type: "trainer",
          team: [
            { dexId: 212, level: 64, moves: ["x_scissor", "iron_head", "swords_dance"] },
            { dexId: 230, level: 65, moves: ["hydro_pump", "dragon_breath", "ice_beam"] },
            { dexId: 248, level: 66, moves: ["crunch", "earthquake", "rock_slide"] },
          ],
          prizeMoney: 6500,
          defeatedText: "Trainer Tower Master: \"Phenomenal! Sail north from Seven Island to challenge Lugia, Ho-Oh, and Deoxys!\"",
        },
      },
    ],
  };

  zones.sevii_sevault_canyon = makeCaveZone({
    id: "sevii_sevault_canyon",
    name: "Sevault Canyon",
    subtitle: "Rocky ravine home to wild Larvitar, Skarmory & Chansey Dance Healer!",
    regionGroup: "sevii_4_7",
    groundColor: 0x78350f,
    pathColor: 0xd97706,
    exits: [
      {
        id: "sc_to_seven",
        label: "North → Seven Island",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_seven_island",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
      {
        id: "sc_to_tanoby",
        label: "South → Tanoby Ruins (Unown)",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_tanoby_ruins",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "chansey_dance_healer",
        name: "Chansey Dancer",
        role: "Canyon Healer",
        spriteKey: "nurse_joy",
        x: 340,
        y: 360,
        shirtColor: 0xf472b6,
        hairColor: 0xfef08a,
        action: { type: "heal" },
      },
    ],
  });

  zones.sevii_tanoby_ruins = makeCaveZone({
    id: "sevii_tanoby_ruins",
    name: "Tanoby Ruins (Seven Chambers)",
    subtitle: "Mysterious stone ruins inhabited by ancient Unown!",
    regionGroup: "sevii_4_7",
    groundColor: 0x334155,
    pathColor: 0x94a3b8,
    exits: [
      {
        id: "tr_to_canyon",
        label: "North → Sevault Canyon",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_sevault_canyon",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
  });

  zones.sevii_navel_rock = makeCaveZone({
    id: "sevii_navel_rock",
    name: "Navel Rock",
    subtitle: "Mystic Sevii Island — Summit Ho-Oh (Lv. 70) & Abyssal Lugia (Lv. 70)!",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 92, y: 86 },
    groundColor: 0x1e293b,
    pathColor: 0xf59e0b,
    exits: [
      {
        id: "nr_to_seven",
        label: "South Pier → Seven Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_seven_island",
        targetX: 330,
        targetY: 95,
        direction: "south",
      },
    ],
    staticEncounters: [
      {
        id: "legendary_lugia",
        x: 320,
        y: 225,
        dexId: 249,
        name: "Lugia",
        level: 70,
        moves: ["hydro_pump", "psychic", "recover", "rain_dance"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Gyaaas!! The Guardian of the Seas — Lugia (Lv. 70) rises from Navel Rock's depths!",
      },
      {
        id: "legendary_hooh",
        x: 800,
        y: 225,
        dexId: 250,
        name: "Ho-Oh",
        level: 70,
        moves: ["fire_blast", "recover", "sunny_day", "sky_attack"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "Shaooo!! Rainbow flames crown Navel Rock's peak — Ho-Oh (Lv. 70) descends!",
      },
    ],
  });

  zones.sevii_birth_island = makeCaveZone({
    id: "sevii_birth_island",
    name: "Birth Island",
    subtitle: "Triangular Meteor Island — Awaken the Mythical DNA Pokémon Deoxys (Lv. 30)!",
    regionGroup: "sevii_4_7",
    mapCoords: { x: 97, y: 86 },
    groundColor: 0x1e1b4b,
    pathColor: 0xec4899,
    exits: [
      {
        id: "bi_to_seven",
        label: "South Pier → Seven Island",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "sevii_seven_island",
        targetX: 790,
        targetY: 95,
        direction: "south",
      },
    ],
    staticEncounters: [
      {
        id: "mythical_deoxys",
        x: 560,
        y: 235,
        dexId: 386,
        name: "Deoxys",
        level: 30,
        moves: ["psychic", "recover", "night_shade", "pursuit"],
        canonSource: "frlg",
        oneTime: true,
        dialogue: "The glowing crimson triangle shatters — Mythical Deoxys (Lv. 30) materializes!",
      },
    ],
  });

  // =========================================================================
  // C. EMERALD UNDERWATER DIVE TRENCHES (EXPLICITLY TAGGED EXPANDED)
  // =========================================================================
  zones.kanto_seafoam_abyss = {
    id: "kanto_seafoam_abyss",
    name: "Seafoam Abyss (Underwater)",
    subtitle: "[Expanded Dive Trench] Beneath Routes 19–20 — Ancient Omanyte, Relicanth & Sunken Treasures!",
    type: "underwater",
    biome: "underwater",
    canonSource: "expanded",
    regionGroup: "underwater",
    mapCoords: { x: 44, y: 89 },
    width: 1120,
    height: 760,
    defaultSpawn: { x: 340, y: 380 },
    groundColor: 0x0f3b57,
    pathColor: 0x155e75,
    skyColor: 0x042f4b,
    roamingCount: 6,
    exits: [
      {
        id: "abyss_surface_exit",
        label: "↑ Surface to Route 19",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_19",
        targetX: 390,
        targetY: 480,
        direction: "north",
      },
    ],
    diveSpots: [
      {
        id: "surface_r19",
        x: 290,
        y: 345,
        w: 100,
        h: 74,
        targetZoneId: "route_19",
        targetX: 390,
        targetY: 480,
        label: "[Space / V] Surface to Route 19",
        isSurface: true,
      },
      {
        id: "surface_r20",
        x: 730,
        y: 225,
        w: 100,
        h: 74,
        targetZoneId: "route_20",
        targetX: 780,
        targetY: 480,
        label: "[Space / V] Surface to Route 20",
        isSurface: true,
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 165, y: 155, w: 255, h: 160 },
      { x: 660, y: 410, w: 270, h: 165 },
    ],
    waterPonds: [],
    bushes: [
      { x: 180, y: 185, kind: "coral" },
      { x: 400, y: 270, kind: "kelp" },
      { x: 525, y: 540, kind: "coral" },
      { x: 855, y: 185, kind: "coral" },
    ],
    treasures: [
      { id: "abyss_water_stone", x: 920, y: 605, label: "Sunken Water Stone!", itemId: "water-stone" },
      { id: "abyss_pearl", x: 155, y: 625, label: "Sunken Big Pearl (+₽2,500)", rewardMoney: 2500 },
    ],
    trees: [],
    rocks: [{ x: 465, y: 165 }, { x: 585, y: 385 }],
    wildTable: KANTO_ENCOUNTERS.kanto_seafoam_abyss.walk,
    npcs: [
      {
        id: "seafoam_diver",
        name: "Diver Mira",
        role: "Abyssal Explorer",
        spriteKey: "diver",
        x: 520,
        y: 280,
        shirtColor: 0x0ea5e9,
        hairColor: 0xfef08a,
        action: {
          type: "dialogue",
          text: "Diver Mira: \"The Seafoam Abyss links Routes 19 and 20 underwater! Ancient Omanyte and Hoenn Relicanth still swim through this coral trench.\"",
        },
      },
    ],
  };

  zones.kanto_cinnabar_trench = {
    id: "kanto_cinnabar_trench",
    name: "Cinnabar Thermal Trench (Underwater)",
    subtitle: "[Expanded Dive Trench] Beneath Route 21 — Volcanic vents, Kabuto, Corsola & Lapras!",
    type: "underwater",
    biome: "underwater",
    canonSource: "expanded",
    regionGroup: "underwater",
    mapCoords: { x: 18, y: 78 },
    width: 1120,
    height: 760,
    defaultSpawn: { x: 340, y: 380 },
    groundColor: 0x0f3b57,
    pathColor: 0x164e63,
    skyColor: 0x042f4b,
    roamingCount: 6,
    exits: [
      {
        id: "trench_surface_exit",
        label: "↑ Surface to Route 21",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_21",
        targetX: 390,
        targetY: 480,
        direction: "north",
      },
    ],
    diveSpots: [
      {
        id: "surface_r21",
        x: 290,
        y: 345,
        w: 100,
        h: 74,
        targetZoneId: "route_21",
        targetX: 390,
        targetY: 480,
        label: "[Space / V] Surface to Route 21",
        isSurface: true,
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 170, y: 155, w: 255, h: 160 },
      { x: 660, y: 410, w: 270, h: 165 },
    ],
    waterPonds: [],
    bushes: [
      { x: 205, y: 205, kind: "coral" },
      { x: 740, y: 465, kind: "kelp" },
      { x: 890, y: 525, kind: "coral" },
    ],
    treasures: [
      { id: "trench_fire_stone", x: 920, y: 205, label: "Volcanic Fire Stone!", itemId: "fire-stone" },
    ],
    trees: [],
    rocks: [{ x: 520, y: 320 }],
    wildTable: KANTO_ENCOUNTERS.kanto_cinnabar_trench.walk,
    npcs: [],
  };

  zones.sevii_coral_depths = {
    id: "sevii_coral_depths",
    name: "Sevii Coral Depths (Underwater)",
    subtitle: "[Expanded Dive Trench] Beneath Five Island — Mantine, Dratini & Sunken Linking Cord!",
    type: "underwater",
    biome: "underwater",
    canonSource: "expanded",
    regionGroup: "underwater",
    mapCoords: { x: 80, y: 89 },
    width: 1120,
    height: 760,
    defaultSpawn: { x: 340, y: 380 },
    groundColor: 0x0f3b57,
    pathColor: 0x0e7490,
    skyColor: 0x042f4b,
    roamingCount: 6,
    exits: [
      {
        id: "sevii_dive_surface_exit",
        label: "↑ Surface to Five Island",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "sevii_five_island",
        targetX: 820,
        targetY: 520,
        direction: "north",
      },
    ],
    diveSpots: [
      {
        id: "surface_five_island",
        x: 290,
        y: 345,
        w: 100,
        h: 74,
        targetZoneId: "sevii_five_island",
        targetX: 820,
        targetY: 520,
        label: "[Space / V] Surface to Five Island",
        isSurface: true,
      },
    ],
    buildings: [],
    tallGrass: [
      { x: 170, y: 155, w: 255, h: 160 },
      { x: 660, y: 410, w: 270, h: 165 },
    ],
    waterPonds: [],
    bushes: [
      { x: 225, y: 205, kind: "coral" },
      { x: 750, y: 465, kind: "kelp" },
    ],
    treasures: [
      { id: "sevii_depths_cord", x: 910, y: 585, label: "Sunken Linking Cord!", itemId: "link-cable" },
    ],
    trees: [],
    rocks: [],
    wildTable: KANTO_ENCOUNTERS.sevii_coral_depths.walk,
    npcs: [],
  };

  // =========================================================================
  // D. ANIME & POKÉMON ADVENTURES MANGA BONUS LANDMARKS (CLEARLY TAGGED)
  // =========================================================================

  // 1. Bill's Lighthouse (Anime EP013)
  zones.anime_bills_lighthouse = makeCaveZone({
    id: "anime_bills_lighthouse",
    name: "Bill's Lighthouse [Anime]",
    subtitle: "Anime EP013 — Coastal cliff where the Giant Silhouette of Dragonite appears in the fog!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 76, y: 18 },
    biome: "forest",
    groundColor: 0x1e3a5f,
    pathColor: 0x93c5fd,
    hasWater: true,
    exits: [
      {
        id: "lh_to_r25",
        label: "West → Route 25 (Bill's Cape)",
        rect: { x: 0, y: 310, w: 42, h: 140 },
        targetZoneId: "route_25",
        targetX: 1015,
        targetY: 380,
        direction: "west",
      },
    ],
    staticEncounters: [
      {
        id: "anime_giant_dragonite",
        x: 860,
        y: 230,
        dexId: 149,
        name: "Lighthouse Dragonite",
        level: 55,
        moves: ["dragon_breath", "hyper_beam", "wing_attack", "thunder_wave"],
        canonSource: "anime",
        oneTime: true,
        dialogue: "A haunting, resonant cry echoes across the ocean fog — the legendary Lighthouse Dragonite appears!",
      },
    ],
    npcs: [
      {
        id: "lighthouse_keeper_bill",
        name: "Lighthouse Researcher",
        role: "EP013 Lore Guide",
        spriteKey: "aide",
        x: 420,
        y: 350,
        shirtColor: 0x10b981,
        hairColor: 0x047857,
        action: {
          type: "dialogue",
          text: "Every misty evening, the lighthouse beam calls out to an ancient, towering Dragonite traveling the Kanto coast!",
        },
      },
    ],
  });

  // 2. Maiden's Peak (Anime EP020)
  zones.anime_maidens_peak = makeCaveZone({
    id: "anime_maidens_peak",
    name: "Maiden's Peak [Anime]",
    subtitle: "Anime EP020 — Summer Festival Shrine & the mischievous talking Gastly!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 45, y: 56 },
    biome: "forest",
    groundColor: 0x2e1065,
    pathColor: 0xf9a8d4,
    exits: [
      {
        id: "mp_to_vermilion",
        label: "East → Vermilion City",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "vermilion_city",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
    ],
    staticEncounters: [
      {
        id: "anime_maidens_gastly",
        x: 420,
        y: 240,
        dexId: 92,
        name: "Illusionist Gastly",
        level: 26,
        moves: ["night_shade", "hypnosis", "shadow_ball", "confuse_ray"],
        canonSource: "anime",
        oneTime: true,
        dialogue: "Hehehe! The trickster Gastly of Maiden's Peak leaps out from the ancient stone statue!",
      },
    ],
  });

  // 3. Pokémon Tech (Anime EP009)
  const giselle = KANTO_BOSS_TRAINERS.giselle_pokemon_tech;
  zones.anime_pokemon_tech = makeCaveZone({
    id: "anime_pokemon_tech",
    name: "Pokémon Technical Institute [Anime]",
    subtitle: "Anime EP009 — Elite Prep Academy led by Honor Student Giselle!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 34, y: 18 },
    biome: "town",
    groundColor: 0x334155,
    pathColor: 0xe2e8f0,
    exits: [
      {
        id: "pt_to_r3",
        label: "South → Route 3",
        rect: { x: 490, y: 718, w: 140, h: 42 },
        targetZoneId: "route_3",
        targetX: 560,
        targetY: 95,
        direction: "south",
      },
    ],
    npcs: [
      {
        id: "giselle_tech_npc",
        name: giselle.name,
        role: giselle.role,
        spriteKey: "lass",
        x: 560,
        y: 260,
        shirtColor: 0xef4444,
        hairColor: 0x78350f,
        action: {
          type: "trainer",
          team: giselle.team,
          prizeMoney: giselle.prizeMoney,
          defeatedText: giselle.defeatedText,
        },
      },
    ],
  });

  // 4. A.J.'s Unofficial Gym (Anime EP008)
  const ajBoss = KANTO_BOSS_TRAINERS.aj_unofficial_gym;
  zones.anime_aj_gym = makeCaveZone({
    id: "anime_aj_gym",
    name: "A.J.'s Unofficial Gym [Anime]",
    subtitle: "Anime EP008 — Challenge A.J. & his 98-Win-Streak Sandshrew!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 46, y: 49 },
    biome: "town",
    groundColor: 0x78350f,
    pathColor: 0xfde68a,
    exits: [
      {
        id: "aj_to_r6",
        label: "East → Route 6",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "route_6",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
    ],
    npcs: [
      {
        id: "aj_trainer_npc",
        name: ajBoss.name,
        role: ajBoss.role,
        spriteKey: "youngster",
        x: 520,
        y: 350,
        shirtColor: 0xd97706,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: ajBoss.team,
          prizeMoney: ajBoss.prizeMoney,
          defeatedText: ajBoss.defeatedText,
        },
      },
    ],
  });

  // 5. P1 Grand Prix Arena (Anime EP029)
  const p1Champ = KANTO_BOSS_TRAINERS.p1_champion_anthony;
  zones.anime_p1_arena = makeCaveZone({
    id: "anime_p1_arena",
    name: "P1 Grand Prix Arena [Anime]",
    subtitle: "Anime EP029 — Kanto's Premier Fighting-Type Tournament Ring!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 26, y: 60 },
    biome: "town",
    groundColor: 0x450a0a,
    pathColor: 0xfca5a5,
    exits: [
      {
        id: "p1_to_r17",
        label: "East → Route 17 (Cycling Road)",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "route_17",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
    ],
    npcs: [
      {
        id: "p1_anthony_npc",
        name: p1Champ.name,
        role: p1Champ.role,
        spriteKey: "hiker",
        x: 520,
        y: 340,
        shirtColor: 0xdc2626,
        hairColor: 0x1e293b,
        action: {
          type: "trainer",
          team: p1Champ.team,
          prizeMoney: p1Champ.prizeMoney,
          defeatedText: p1Champ.defeatedText,
        },
      },
    ],
  });

  // 6. Dark City (Anime EP042)
  const yasKaz = KANTO_BOSS_TRAINERS.dark_city_yas_kaz;
  zones.anime_dark_city = makeCaveZone({
    id: "anime_dark_city",
    name: "Dark City [Anime]",
    subtitle: "Anime EP042 — Rival Yas & Kaz Gyms (Scyther vs. Electabuzz)!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 64, y: 78 },
    biome: "town",
    groundColor: 0x1e293b,
    pathColor: 0x94a3b8,
    exits: [
      {
        id: "dc_to_r14",
        label: "North → Route 14",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_14",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    npcs: [
      {
        id: "dark_city_rivals",
        name: yasKaz.name,
        role: yasKaz.role,
        spriteKey: "villain_kanto",
        x: 560,
        y: 350,
        shirtColor: 0x7c3aed,
        hairColor: 0xdc2626,
        action: {
          type: "trainer",
          team: yasKaz.team,
          prizeMoney: yasKaz.prizeMoney,
          defeatedText: yasKaz.defeatedText,
        },
      },
    ],
  });

  // 7. New Island / Mewtwo's Castle (Anime M01)
  const cloneMaster = KANTO_BOSS_TRAINERS.new_island_clone_master;
  zones.anime_new_island = makeCaveZone({
    id: "anime_new_island",
    name: "New Island — Mewtwo's Castle [Anime M01]",
    subtitle: "Mewtwo Strikes Back — Stormy fortress with the Clone Starter Trio & Mythical Mew!",
    canonSource: "anime",
    regionGroup: "anime_manga",
    mapCoords: { x: 58, y: 88 },
    biome: "league",
    groundColor: 0x1e1b4b,
    pathColor: 0xa855f7,
    exits: [
      {
        id: "ni_to_r19",
        label: "North Sea → Route 19",
        rect: { x: 490, y: 0, w: 140, h: 42 },
        targetZoneId: "route_19",
        targetX: 560,
        targetY: 660,
        direction: "north",
      },
    ],
    staticEncounters: [
      {
        id: "mythical_mew_new_island",
        x: 840,
        y: 230,
        dexId: 151,
        name: "Mew",
        level: 50,
        moves: ["psychic", "ancient_power", "mega_punch", "recover"],
        canonSource: "anime",
        oneTime: true,
        dialogue: "Mew! Playfully floating inside a pink psychic bubble, Mythical Mew (Lv. 50) greets you!",
      },
    ],
    npcs: [
      {
        id: "new_island_clones",
        name: cloneMaster.name,
        role: cloneMaster.role,
        spriteKey: "champion_kanto",
        x: 520,
        y: 350,
        shirtColor: 0x6d28d9,
        hairColor: 0xc4b5fd,
        action: {
          type: "trainer",
          team: cloneMaster.team,
          prizeMoney: cloneMaster.prizeMoney,
          defeatedText: cloneMaster.defeatedText,
        },
      },
    ],
  });

  // 8. Viridian Forest Shrine (Pokémon Adventures Manga)
  zones.manga_viridian_shrine = makeCaveZone({
    id: "manga_viridian_shrine",
    name: "Viridian Forest Shrine [Manga]",
    subtitle: "Pokémon Adventures Manga — Sacred grove blessed by the Viridian Forest's healing power!",
    canonSource: "manga",
    regionGroup: "anime_manga",
    mapCoords: { x: 12, y: 37 },
    biome: "forest",
    groundColor: 0x064e3b,
    pathColor: 0x6ee7b7,
    exits: [
      {
        id: "vs_to_vforest",
        label: "East → Viridian Forest",
        rect: { x: 1078, y: 310, w: 42, h: 140 },
        targetZoneId: "viridian_forest",
        targetX: 95,
        targetY: 380,
        direction: "east",
      },
    ],
    npcs: [
      {
        id: "manga_yellow_healer",
        name: "Forest Child Yellow",
        role: "Viridian Forest Healer (Manga)",
        spriteKey: "lass",
        x: 520,
        y: 340,
        shirtColor: 0xfacc15,
        hairColor: 0xfde047,
        hatColor: 0xf59e0b,
        action: {
          type: "story_event",
          title: "Viridian Forest Blessing!",
          text: "Yellow: \"Those born in Viridian Forest can feel the hearts of Pokémon and heal their wounds! Your team is completely restored—and take this Leaf Stone!\"",
          afterText: "Yellow: \"May the Viridian Forest always watch over you and your Pokémon!\"",
          givesItem: "leaf-stone",
          healsParty: true,
        },
      },
    ],
  });

  return zones;
}
