import { CanonSource } from "@/types/pokemon";

export interface ResearchRecord {
  id: string;
  category:
    | "town_city"
    | "route"
    | "dungeon"
    | "sevii_island"
    | "anime_manga"
    | "underwater"
    | "gym_league"
    | "story_hm";
  name: string;
  canonSource: CanonSource;
  bulbapediaRef: string;
  verificationStatus: "verified" | "combined_frlg" | "anime_manga_adaptation" | "expanded_crossgen";
  notes: string;
}

export interface PreservedMechanicRecord {
  id: string;
  system: string;
  status: "preserved" | "upgraded";
  fileRefs: string[];
  notes: string;
}

export const KANTO_RESEARCH_MANIFEST: ResearchRecord[] = [
  {
    id: "kanto_towns",
    category: "town_city",
    name: "11 Canonical Kanto Towns & Cities",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto",
    verificationStatus: "verified",
    notes: "Pallet Town, Viridian City, Pewter City, Cerulean City, Vermilion City, Lavender Town, Celadon City, Fuchsia City, Saffron City, Cinnabar Island, Indigo Plateau.",
  },
  {
    id: "kanto_routes_1_25",
    category: "route",
    name: "Kanto Routes 1–25 (Land & Sea)",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Kanto_Routes",
    verificationStatus: "combined_frlg",
    notes: "Complete interconnected Kanto mainland and southern sea loop (Routes 1–25) with FireRed + LeafGreen paired exclusives merged.",
  },
  {
    id: "kanto_dungeons",
    category: "dungeon",
    name: "Multi-Floor Caves, Towers & Dungeons",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Category:Kanto_locations",
    verificationStatus: "combined_frlg",
    notes: "Viridian Forest, Mt. Moon (1F/B1F/B2F), Diglett's Cave, Rock Tunnel (1F/B1F), Rocket Hideout (B1F/B4F), Pokémon Tower (1F/3F/5F/7F), Silph Co. (1F/5F/11F), Safari Zone (Center/East/North/West), Power Plant, Pokémon Mansion (1F/2F/B1F), Seafoam Islands (1F/B2F/B4F), Victory Road (1F/2F/3F), Cerulean Cave (1F/2F/B1F).",
  },
  {
    id: "kanto_gyms_league",
    category: "gym_league",
    name: "8 Kanto Gyms + Indigo Plateau Elite Four & Champion Blue",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Indigo_Plateau",
    verificationStatus: "verified",
    notes: "Exact FRLG Gym Leader teams, levels, movesets, Badge unlocks, and TM rewards; Lorelei, Bruno, Agatha, Lance + starter-dependent Champion Blue initial & post-National Dex rematch teams.",
  },
  {
    id: "kanto_hms_story",
    category: "story_hm",
    name: "FRLG Story Progression & HMs 01–07 (+ HM08 Dive)",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/HM",
    verificationStatus: "verified",
    notes: "Oak's Parcel, Pokédex, Pewter Museum, Mt. Moon Fossils, Bill's Sea Cottage, S.S. Anne (HM01 Cut), Route 2 Aide (HM05 Flash), Route 16 House (HM02 Fly), Rocket Hideout (Silph Scope), Pokémon Tower (Poké Flute), Saffron Guard (Tea), Silph Co. (Master Ball/Lapras), Safari Zone (HM03 Surf & Gold Teeth -> HM04 Strength), Cinnabar Mansion (Secret Key), Ember Spa (HM06 Rock Smash), Icefall Cave (HM07 Waterfall), Ruby & Sapphire Network Machine.",
  },
  {
    id: "sevii_islands",
    category: "sevii_island",
    name: "All 7 Sevii Islands + Navel Rock & Birth Island",
    canonSource: "frlg",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Sevii_Islands",
    verificationStatus: "combined_frlg",
    notes: "One Island (Kindle Road, Ember Spa, Mt. Ember / Moltres & Ruby), Two Island (Cape Brink Move Tutor), Three Island (Bond Bridge, Berry Forest), Four Island (Icefall Cave / HM07 Waterfall), Five Island (Meadow, Rocket Warehouse / Sapphire, Resort Gorgeous, Lost Cave), Six Island (Water Path, Pattern Bush, Ruin Valley, Dotted Hole, Outcast Island), Seven Island (Trainer Tower, Sevault Canyon, Tanoby Ruins), plus Navel Rock (Lugia/Ho-Oh) and Birth Island (Deoxys).",
  },
  {
    id: "anime_manga_kanto",
    category: "anime_manga",
    name: "Anime & Pokémon Adventures Manga Kanto Landmarks",
    canonSource: "anime",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Category:Anime-exclusive_locations_in_Kanto",
    verificationStatus: "anime_manga_adaptation",
    notes: "Explicitly tagged non-FRLG open-world landmarks: Bill's Lighthouse (EP013), Maiden's Peak (EP020), Dark City (EP042), New Island / Mewtwo's Castle (M01), Pokémon Tech (EP009), A.J.'s Unofficial Gym (EP008), P1 Grand Prix Arena (EP029), and Viridian Forest Shrine (Pokémon Adventures Manga).",
  },
  {
    id: "emerald_dive_dynamax",
    category: "underwater",
    name: "Emerald Underwater Dive Trenches & Dynamax Dens",
    canonSource: "expanded",
    bulbapediaRef: "https://bulbapedia.bulbagarden.net/wiki/Dive_(move)",
    verificationStatus: "expanded_crossgen",
    notes: "Seamless cross-gen integration: Emerald-style Dive trenches on Routes 19–21 and Sevii waters leading to explorable underwater reefs, plus Dynamax Raid Dens distributed across Kanto & Sevii wild areas.",
  },
];

export const PRESERVED_MECHANICS_INVENTORY: PreservedMechanicRecord[] = [
  {
    id: "gimmick_mega",
    system: "Mega Evolution",
    status: "upgraded",
    fileRefs: ["src/data/kantoSpecies.ts", "src/engine/battleEngine.ts", "src/components/BattleModal.tsx"],
    notes: "Upgraded with true Kanto Mega form stat/type/ability transformations (Venusaur, Charizard X, Blastoise, Beedrill, Pidgeot, Alakazam, Slowbro, Gengar, Kangaskhan, Pinsir, Gyarados, Aerodactyl, Mewtwo Y) that cleanly revert after battle.",
  },
  {
    id: "gimmick_zmove",
    system: "Z-Moves",
    status: "upgraded",
    fileRefs: ["src/data/moves.ts", "src/engine/battleEngine.ts", "src/components/BattleModal.tsx"],
    notes: "Preserved with canonical type-named Z-Moves (Breakneck Blitz, Inferno Overdrive, Gigavolt Havoc, etc.) and one-use-per-battle burst power.",
  },
  {
    id: "gimmick_dynamax",
    system: "Dynamax / Max Moves & Raid Dens",
    status: "preserved",
    fileRefs: ["src/engine/battleEngine.ts", "src/components/BattleModal.tsx", "src/components/PhaserOverworld.tsx"],
    notes: "Preserved 3-turn Dynamax 1.5x HP boost, Max Move names, and glowing Dynamax Raid Dens across Kanto routes, caves, seas, and Sevii Islands.",
  },
  {
    id: "gimmick_tera",
    system: "Terastallization",
    status: "preserved",
    fileRefs: ["src/engine/battleEngine.ts", "src/components/BattleModal.tsx"],
    notes: "Preserved Tera Type switching, 2.0x Adaptability-style STAB on matching original type, and Tera Aura cosmetics.",
  },
  {
    id: "lets_go_traversal",
    system: "Let's Go Aerial Flying, Surfing & Partner Following",
    status: "upgraded",
    fileRefs: ["src/components/PhaserOverworld.tsx", "src/assets/pixelSpriteAtlas.ts", "src/components/TownMapModal.tsx"],
    notes: "Upgraded with visible Flying mount soaring + Fly takeoff/landing transitions, visible Surfing Pokémon mount on water, and interactive partner emotes.",
  },
  {
    id: "emerald_dive",
    system: "Emerald Underwater Dive Exploration",
    status: "upgraded",
    fileRefs: ["src/components/PhaserOverworld.tsx", "src/data/kanto/kantoDungeonsAndSevii.ts"],
    notes: "Preserved and integrated across Kanto Routes 19–21 and Sevii seas with underwater coral trenches, treasures, and surfacing points.",
  },
  {
    id: "linking_cord_qol",
    system: "Linking Cord, Exp Share, Shiny Charm & Battle Engine",
    status: "upgraded",
    fileRefs: ["src/engine/battleEngine.ts", "src/components/BagAndMartModal.tsx", "src/data/items.ts"],
    notes: "Preserved Linking Cord trade evolutions (Alakazam, Machamp, Golem, Gengar, Scizor, Steelix, Kingdra) and added full stone/branch evolutions + TM/HM teaching.",
  },
  {
    id: "multi_region_arcade_multiplayer",
    system: "Other 8 Regions (Johto–Paldea), Arcade, Daycare & Y-Comm Socket.IO",
    status: "preserved",
    fileRefs: ["src/data/worldMaps.ts", "src/components/DaycareAndMiniGamesModal.tsx", "src/components/YCommModal.tsx", "server.ts"],
    notes: "Johto through Paldea remain 100% playable alongside retro arcade mini-games (Slots, Pinball, Voltorb Flip), Daycare breeding, and real-time Y-Comm multiplayer.",
  },
];
