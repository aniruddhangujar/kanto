import { CanonSource, HMType, KantoStoryFlag, PokemonType } from "@/types/pokemon";

export interface TrainerMonSpec {
  dexId: number;
  level: number;
  moves?: string[];
  heldItem?: string;
}

export interface KantoGymLeaderSpec {
  id: string;
  gymIndex: number;
  name: string;
  title: string;
  city: string;
  gymZoneId: string;
  badge: string;
  type: PokemonType;
  tmReward: string;
  tmMoveId: string;
  hmUnlock?: HMType;
  setsFlag: KantoStoryFlag;
  prizeMoney: number;
  introText: string;
  defeatedText: string;
  sourceRef: string;
  team: TrainerMonSpec[];
}

export interface KantoLeagueMemberSpec {
  index: number;
  id: string;
  name: string;
  role: string;
  type: PokemonType;
  zoneId: string;
  prizeMoney: number;
  introText: string;
  defeatedText: string;
  sourceRef: string;
  team: TrainerMonSpec[];
  rematchTeam: TrainerMonSpec[];
}

// Canonical FireRed/LeafGreen Gym Leaders (Bulbapedia verified)
export const KANTO_GYM_LEADERS: KantoGymLeaderSpec[] = [
  {
    id: "k1",
    gymIndex: 0,
    name: "Leader Brock",
    title: "The Rock-Solid Pokémon Trainer!",
    city: "Pewter City",
    gymZoneId: "pewter_gym",
    badge: "Boulder Badge",
    type: "Rock",
    tmReward: "tm39-rock-tomb",
    tmMoveId: "rock_tomb",
    hmUnlock: "Flash",
    setsFlag: "brock_defeated",
    prizeMoney: 1400,
    introText: "Brock: \"My rock-hard willpower is evident even in my Pokémon! Let's see what you've got!\"",
    defeatedText: "Brock: \"I took you for granted. As proof of your victory, take the Boulder Badge and TM39 Rock Tomb! You can now use Flash outside battle.\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Brock#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 74, level: 12, moves: ["tackle", "defense_curl"] },
      { dexId: 95, level: 14, moves: ["tackle", "bind", "rock_tomb", "harden"] },
    ],
  },
  {
    id: "k2",
    gymIndex: 1,
    name: "Leader Misty",
    title: "The Tomboyish Mermaid!",
    city: "Cerulean City",
    gymZoneId: "cerulean_gym",
    badge: "Cascade Badge",
    type: "Water",
    tmReward: "tm03-water-pulse",
    tmMoveId: "water_pulse",
    hmUnlock: "Cut",
    setsFlag: "misty_defeated",
    prizeMoney: 2100,
    introText: "Misty: \"My policy is an all-out offensive with Water-type Pokémon! Are you ready?\"",
    defeatedText: "Misty: \"Wow! You're too much! Take the Cascade Badge and TM03 Water Pulse! Now you can use Cut outside battle once you get HM01!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Misty#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 120, level: 18, moves: ["tackle", "harden", "recover", "water_pulse"] },
      { dexId: 121, level: 21, moves: ["rapid_spin", "swift", "recover", "water_pulse"] },
    ],
  },
  {
    id: "k3",
    gymIndex: 2,
    name: "Leader Lt. Surge",
    title: "The Lightning American!",
    city: "Vermilion City",
    gymZoneId: "vermilion_gym",
    badge: "Thunder Badge",
    type: "Electric",
    tmReward: "tm34-shock-wave",
    tmMoveId: "shock_wave",
    hmUnlock: "Fly",
    setsFlag: "surge_defeated",
    prizeMoney: 2400,
    introText: "Lt. Surge: \"Hey, kid! Electric Pokémon saved me during the war! I'm gonna zap you into paralysis!\"",
    defeatedText: "Lt. Surge: \"Whoa! You're the real deal, kid! Take the Thunder Badge and TM34 Shock Wave! You can now soar across Kanto with HM02 Fly!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Lt._Surge#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 100, level: 21, moves: ["shock_wave", "tackle", "screech", "double_team"] },
      { dexId: 25, level: 18, moves: ["shock_wave", "quick_attack", "thunder_wave", "double_team"] },
      { dexId: 26, level: 24, moves: ["shock_wave", "quick_attack", "thunder_wave", "double_team"] },
    ],
  },
  {
    id: "k4",
    gymIndex: 3,
    name: "Leader Erika",
    title: "The Nature-Loving Princess!",
    city: "Celadon City",
    gymZoneId: "celadon_gym",
    badge: "Rainbow Badge",
    type: "Grass",
    tmReward: "tm19-giga-drain",
    tmMoveId: "giga_drain",
    hmUnlock: "Strength",
    setsFlag: "erika_defeated",
    prizeMoney: 2900,
    introText: "Erika: \"Hello... Lovely weather, isn't it? My name is Erika. I shall not lose.\"",
    defeatedText: "Erika: \"Oh! I concede defeat. You are remarkably strong. Please accept the Rainbow Badge and TM19 Giga Drain!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Erika#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 71, level: 29, moves: ["giga_drain", "stun_spore", "acid", "poison_powder"] },
      { dexId: 114, level: 24, moves: ["giga_drain", "poison_powder", "constrict", "synthesis"] },
      { dexId: 45, level: 29, moves: ["giga_drain", "stun_spore", "acid", "sleep_powder"] },
    ],
  },
  {
    id: "k5",
    gymIndex: 4,
    name: "Leader Koga",
    title: "The Poisonous Ninja Master!",
    city: "Fuchsia City",
    gymZoneId: "fuchsia_gym",
    badge: "Soul Badge",
    type: "Poison",
    tmReward: "tm06-toxic",
    tmMoveId: "toxic",
    hmUnlock: "Surf",
    setsFlag: "koga_defeated",
    prizeMoney: 4300,
    introText: "Koga: \"Fwahahaha! Feel the despair of poison and sleep techniques!\"",
    defeatedText: "Koga: \"Humph! You have proven your worth! Take the Soul Badge and TM06 Toxic! You can now Surf across Kanto's seas and Dive into deep trenches!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Koga#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 109, level: 37, moves: ["sludge", "smokescreen", "selfdestruct", "toxic"] },
      { dexId: 89, level: 39, moves: ["minimize", "sludge", "acid_armor", "toxic"] },
      { dexId: 109, level: 37, moves: ["sludge", "smokescreen", "selfdestruct", "toxic"] },
      { dexId: 110, level: 43, moves: ["tackle", "sludge", "smokescreen", "toxic"] },
    ],
  },
  {
    id: "k6",
    gymIndex: 5,
    name: "Leader Sabrina",
    title: "The Master of Psychic Pokémon!",
    city: "Saffron City",
    gymZoneId: "saffron_gym",
    badge: "Marsh Badge",
    type: "Psychic",
    tmReward: "tm04-calm-mind",
    tmMoveId: "calm_mind",
    hmUnlock: "Rock Smash",
    setsFlag: "sabrina_defeated",
    prizeMoney: 4300,
    introText: "Sabrina: \"I had a vision of your arrival! I dislike fighting, but if you wish, I will show you my psychic powers!\"",
    defeatedText: "Sabrina: \"Your power... It far exceeds what I foresaw. Take the Marsh Badge and TM04 Calm Mind!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Sabrina#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 64, level: 38, moves: ["psybeam", "reflect", "future_sight", "calm_mind"] },
      { dexId: 122, level: 37, moves: ["barrier", "psybeam", "baton_pass", "calm_mind"] },
      { dexId: 49, level: 38, moves: ["supersonic", "gust", "leech_life", "psybeam"] },
      { dexId: 65, level: 43, moves: ["psychic", "recover", "future_sight", "calm_mind"] },
    ],
  },
  {
    id: "k7",
    gymIndex: 6,
    name: "Leader Blaine",
    title: "The Hotheaded Quiz Master!",
    city: "Cinnabar Island",
    gymZoneId: "cinnabar_gym",
    badge: "Volcano Badge",
    type: "Fire",
    tmReward: "tm38-fire-blast",
    tmMoveId: "fire_blast",
    hmUnlock: "Dive",
    setsFlag: "blaine_defeated",
    prizeMoney: 4700,
    introText: "Blaine: \"Hah! I am Blaine, the red-hot Leader of Cinnabar Gym! You'd better have Burn Heal!\"",
    defeatedText: "Blaine: \"I have burned down to nothing! Take the Volcano Badge and TM38 Fire Blast! Bill is waiting outside to invite you to the Sevii Islands!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Blaine#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 58, level: 42, moves: ["bite", "roar", "take_down", "fire_blast"] },
      { dexId: 77, level: 40, moves: ["stomp", "bounce", "fire_spin", "fire_blast"] },
      { dexId: 78, level: 42, moves: ["stomp", "bounce", "fire_spin", "fire_blast"] },
      { dexId: 59, level: 47, moves: ["bite", "roar", "take_down", "fire_blast"] },
    ],
  },
  {
    id: "k8",
    gymIndex: 7,
    name: "Leader Giovanni",
    title: "The Self-Proclaimed Strongest Trainer!",
    city: "Viridian City",
    gymZoneId: "viridian_gym",
    badge: "Earth Badge",
    type: "Ground",
    tmReward: "tm26-earthquake",
    tmMoveId: "earthquake",
    hmUnlock: "Waterfall",
    setsFlag: "giovanni_viridian_defeated",
    prizeMoney: 5000,
    introText: "Giovanni: \"Fwahahaha! Welcome to my hideout—and Viridian Gym! Face the raw power of the earth!\"",
    defeatedText: "Giovanni: \"Ha! That was a truly intense fight. Take the Earth Badge and TM26 Earthquake! With all 8 Badges, Victory Road and the Indigo Plateau await!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Giovanni#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 111, level: 45, moves: ["take_down", "rock_blast", "scary_face", "earthquake"].map((m) => (m === "rock_blast" ? "rock_slide" : m)) },
      { dexId: 51, level: 42, moves: ["slash", "sand_attack", "mud_slap", "earthquake"] },
      { dexId: 31, level: 44, moves: ["double_kick", "earthquake", "poison_sting", "body_slam"] },
      { dexId: 34, level: 45, moves: ["thrash", "earthquake", "double_kick", "horn_attack"] },
      { dexId: 111, level: 50, moves: ["take_down", "rock_slide", "scary_face", "earthquake"] },
    ],
  },
];

// Canonical FireRed/LeafGreen Elite Four (Initial + Post-National Dex Rematch)
export const KANTO_ELITE_FOUR: KantoLeagueMemberSpec[] = [
  {
    index: 0,
    id: "e4_lorelei",
    name: "Elite Four Lorelei",
    role: "Ice Specialist",
    type: "Ice",
    zoneId: "indigo_lorelei_room",
    prizeMoney: 5400,
    introText: "Lorelei: \"Welcome to the Pokémon League! No one can best me when it comes to icy Pokémon. Are you ready?\"",
    defeatedText: "Lorelei: \"You're better than I thought! Go on ahead—you only got a taste of the Pokémon League's power!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Lorelei#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 87, level: 52, moves: ["surf", "ice_beam", "hail", "safeguard"] },
      { dexId: 91, level: 51, moves: ["dive", "hail", "supersonic", "ice_beam"] },
      { dexId: 80, level: 52, moves: ["ice_beam", "surf", "amnesia", "yawn"] },
      { dexId: 124, level: 54, moves: ["ice_punch", "double_team", "psychic", "sing"] },
      { dexId: 131, level: 54, moves: ["confuse_ray", "psychic", "surf", "ice_beam"] },
    ],
    rematchTeam: [
      { dexId: 87, level: 64, moves: ["ice_beam", "surf", "signal_beam", "double_team"] },
      { dexId: 91, level: 63, moves: ["ice_beam", "surf", "supersonic", "explosion"] },
      { dexId: 221, level: 63, moves: ["earthquake", "blizzard", "rock_slide", "double_edge"] },
      { dexId: 124, level: 66, moves: ["ice_beam", "psychic", "calm_mind", "sing"] },
      { dexId: 131, level: 66, moves: ["ice_beam", "surf", "thunder", "psychic"] },
    ],
  },
  {
    index: 1,
    id: "e4_bruno",
    name: "Elite Four Bruno",
    role: "Fighting Specialist",
    type: "Fighting",
    zoneId: "indigo_bruno_room",
    prizeMoney: 5600,
    introText: "Bruno: \"I am Bruno of the Elite Four! Through rigorous training, people and Pokémon can become stronger without limit. Hoo hah!\"",
    defeatedText: "Bruno: \"Why? How could I lose? My job is done. Go face your next challenge!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Bruno#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 95, level: 51, moves: ["earthquake", "rock_tomb", "iron_tail", "roar"] },
      { dexId: 107, level: 53, moves: ["sky_uppercut", "mach_punch", "rock_tomb", "fire_punch"] },
      { dexId: 106, level: 53, moves: ["mega_kick", "brick_break", "facade", "low_kick"] },
      { dexId: 95, level: 54, moves: ["double_edge", "earthquake", "iron_tail", "sand_attack"] },
      { dexId: 68, level: 56, moves: ["cross_chop", "bulk_up", "scary_face", "rock_tomb"] },
    ],
    rematchTeam: [
      { dexId: 208, level: 65, moves: ["iron_tail", "earthquake", "crunch", "rock_slide"] },
      { dexId: 107, level: 65, moves: ["sky_uppercut", "mach_punch", "ice_punch", "thunder_punch"] },
      { dexId: 106, level: 65, moves: ["high_jump_kick", "earthquake", "rock_slide", "facade"] },
      { dexId: 208, level: 66, moves: ["iron_tail", "earthquake", "double_edge", "iron_defense"] },
      { dexId: 68, level: 68, moves: ["cross_chop", "earthquake", "rock_slide", "bulk_up"] },
    ],
  },
  {
    index: 2,
    id: "e4_agatha",
    name: "Elite Four Agatha",
    role: "Ghost Specialist",
    type: "Ghost",
    zoneId: "indigo_agatha_room",
    prizeMoney: 5800,
    introText: "Agatha: \"I am Agatha of the Elite Four! Oak's taken a lot of interest in you, child. I'll show you how a real Trainer fights!\"",
    defeatedText: "Agatha: \"Woo-hoo! You're something special, child! Run along now to the final Elite Four chamber!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Agatha#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 94, level: 54, moves: ["shadow_punch", "confuse_ray", "toxic", "double_team"] },
      { dexId: 42, level: 54, moves: ["confuse_ray", "air_cutter", "bite", "sludge_bomb"] },
      { dexId: 93, level: 53, moves: ["hypnosis", "shadow_ball", "night_shade", "confuse_ray"] },
      { dexId: 24, level: 56, moves: ["sludge_bomb", "screech", "bite", "iron_tail"] },
      { dexId: 94, level: 58, moves: ["shadow_ball", "sludge_bomb", "hypnosis", "night_shade"] },
    ],
    rematchTeam: [
      { dexId: 94, level: 66, moves: ["shadow_ball", "psychic", "confuse_ray", "thunderbolt"] },
      { dexId: 169, level: 66, moves: ["sludge_bomb", "air_cutter", "shadow_ball", "confuse_ray"] },
      { dexId: 200, level: 65, moves: ["shadow_ball", "psychic", "thunderbolt", "confuse_ray"] },
      { dexId: 24, level: 68, moves: ["sludge_bomb", "earthquake", "crunch", "iron_tail"] },
      { dexId: 94, level: 70, moves: ["shadow_ball", "sludge_bomb", "thunderbolt", "hypnosis"] },
    ],
  },
  {
    index: 3,
    id: "e4_lance",
    name: "Elite Four Lance",
    role: "Dragon Master",
    type: "Dragon",
    zoneId: "indigo_lance_room",
    prizeMoney: 6000,
    introText: "Lance: \"Ah! I've heard about you! I lead the Elite Four—you can call me Lance the Dragon Trainer!\"",
    defeatedText: "Lance: \"That's it! I hate to admit it, but you are a Pokémon master! One more challenge waits ahead—Champion Blue!\"",
    sourceRef: "https://bulbapedia.bulbagarden.net/wiki/Lance#Pok.C3.A9mon_FireRed_and_LeafGreen",
    team: [
      { dexId: 130, level: 56, moves: ["hyper_beam", "dragon_rage", "twister", "bite"] },
      { dexId: 148, level: 54, moves: ["hyper_beam", "safeguard", "dragon_rage", "outrage"] },
      { dexId: 148, level: 54, moves: ["hyper_beam", "safeguard", "outrage", "thunder_wave"] },
      { dexId: 142, level: 58, moves: ["hyper_beam", "ancient_power", "wing_attack", "scary_face"] },
      { dexId: 149, level: 60, moves: ["hyper_beam", "safeguard", "outrage", "wing_attack"] },
    ],
    rematchTeam: [
      { dexId: 130, level: 68, moves: ["hyper_beam", "earthquake", "hydro_pump", "dragon_dance"] },
      { dexId: 149, level: 66, moves: ["outrage", "thunder", "ice_beam", "earthquake"] },
      { dexId: 230, level: 66, moves: ["hydro_pump", "ice_beam", "dragon_breath", "hyper_beam"] },
      { dexId: 142, level: 70, moves: ["rock_slide", "earthquake", "aerial_ace", "hyper_beam"] },
      { dexId: 149, level: 72, moves: ["outrage", "fire_blast", "hyper_beam", "dragon_dance"] },
    ],
  },
];

// Starter-dependent Champion Blue teams (Bulbapedia FRLG verified)
// starterDexId: 1 (Bulbasaur -> Blue has Charizard), 4 (Charmander -> Blastoise), 7 (Squirtle -> Venusaur)
export function getChampionBlueTeam(starterDexId: number, isRematch = false): TrainerMonSpec[] {
  const s = starterDexId === 1 || starterDexId === 4 || starterDexId === 7 ? starterDexId : 4;

  if (!isRematch) {
    if (s === 1) {
      // Player chose Bulbasaur -> Blue has Charizard, Exeggutor, Gyarados
      return [
        { dexId: 18, level: 59, moves: ["aerial_ace", "feather_dance", "sand_attack", "quick_attack"] },
        { dexId: 65, level: 57, moves: ["psychic", "future_sight", "reflect", "recover"] },
        { dexId: 112, level: 59, moves: ["take_down", "earthquake", "rock_tomb", "scary_face"] },
        { dexId: 103, level: 59, moves: ["giga_drain", "solar_beam", "sleep_powder", "light_screen"] },
        { dexId: 130, level: 61, moves: ["hydro_pump", "dragon_rage", "bite", "thrash"] },
        { dexId: 6, level: 63, moves: ["fire_blast", "aerial_ace", "slash", "fire_spin"] },
      ];
    }
    if (s === 7) {
      // Player chose Squirtle -> Blue has Venusaur, Arcanine, Gyarados
      return [
        { dexId: 18, level: 59, moves: ["aerial_ace", "feather_dance", "sand_attack", "quick_attack"] },
        { dexId: 65, level: 57, moves: ["psychic", "future_sight", "reflect", "recover"] },
        { dexId: 112, level: 59, moves: ["take_down", "earthquake", "rock_tomb", "scary_face"] },
        { dexId: 130, level: 59, moves: ["hydro_pump", "dragon_rage", "bite", "thrash"] },
        { dexId: 59, level: 61, moves: ["extreme_speed", "flamethrower", "roar", "bite"] },
        { dexId: 3, level: 63, moves: ["solar_beam", "synthesis", "sunny_day", "giga_drain"] },
      ];
    }
    // Player chose Charmander (default) -> Blue has Blastoise, Exeggutor, Arcanine
    return [
      { dexId: 18, level: 59, moves: ["aerial_ace", "feather_dance", "sand_attack", "quick_attack"] },
      { dexId: 65, level: 57, moves: ["psychic", "future_sight", "reflect", "recover"] },
      { dexId: 112, level: 59, moves: ["take_down", "earthquake", "rock_tomb", "scary_face"] },
      { dexId: 59, level: 59, moves: ["extreme_speed", "flamethrower", "roar", "bite"] },
      { dexId: 103, level: 61, moves: ["giga_drain", "solar_beam", "sleep_powder", "light_screen"] },
      { dexId: 9, level: 63, moves: ["hydro_pump", "rain_dance", "skull_bash", "bite"].map((m) => (m === "skull_bash" ? "ice_beam" : m)) },
    ];
  }

  // Post-National Dex Rematch (Sevii Network Machine completed — Bulbapedia FRLG Round 2)
  const core: TrainerMonSpec[] = [
    { dexId: 214, level: 72, moves: ["megahorn", "brick_break", "earthquake", "rock_slide"] },
    { dexId: 65, level: 73, moves: ["psychic", "shadow_ball", "calm_mind", "recover"] },
    { dexId: 248, level: 72, moves: ["crunch", "earthquake", "rock_slide", "thunderbolt"] },
  ];
  if (s === 1) {
    return [
      ...core,
      { dexId: 103, level: 73, moves: ["psychic", "giga_drain", "solar_beam", "sleep_powder"] },
      { dexId: 130, level: 73, moves: ["hydro_pump", "earthquake", "hyper_beam", "dragon_dance"] },
      { dexId: 6, level: 75, moves: ["fire_blast", "aerial_ace", "earthquake", "dragon_claw"] },
    ];
  }
  if (s === 7) {
    return [
      ...core,
      { dexId: 130, level: 73, moves: ["hydro_pump", "earthquake", "hyper_beam", "dragon_dance"] },
      { dexId: 59, level: 73, moves: ["extreme_speed", "overheat", "crunch", "iron_tail"] },
      { dexId: 3, level: 75, moves: ["solar_beam", "sludge_bomb", "earthquake", "synthesis"] },
    ];
  }
  return [
    ...core,
    { dexId: 59, level: 73, moves: ["extreme_speed", "overheat", "crunch", "iron_tail"] },
    { dexId: 103, level: 73, moves: ["psychic", "giga_drain", "solar_beam", "sleep_powder"] },
    { dexId: 9, level: 75, moves: ["hydro_pump", "ice_beam", "earthquake", "bite"] },
  ];
}

// Rival Blue progression encounters across Kanto
export function getRivalBlueTeam(stage: "pallet" | "route22" | "cerulean" | "ss_anne" | "tower" | "silph" | "route22_late", starterDexId: number): TrainerMonSpec[] {
  const aceBase = starterDexId === 1 ? 4 : starterDexId === 7 ? 1 : 7;
  const aceMid = aceBase + 1;
  const aceFinal = aceBase + 2;

  switch (stage) {
    case "pallet":
      return [{ dexId: aceBase, level: 5 }];
    case "route22":
      return [
        { dexId: 16, level: 9, moves: ["tackle", "sand_attack", "gust"] },
        { dexId: aceBase, level: 9 },
      ];
    case "cerulean":
      return [
        { dexId: 17, level: 17, moves: ["gust", "quick_attack", "sand_attack"] },
        { dexId: 63, level: 16, moves: ["confusion"] },
        { dexId: 19, level: 15, moves: ["quick_attack", "hyper_fang", "tail_whip"] },
        { dexId: aceMid, level: 18 },
      ];
    case "ss_anne":
      return [
        { dexId: 17, level: 19, moves: ["gust", "quick_attack", "wing_attack"] },
        { dexId: 20, level: 16, moves: ["quick_attack", "hyper_fang", "bite"] },
        { dexId: 64, level: 18, moves: ["confusion", "psybeam", "kinesis"] },
        { dexId: aceMid, level: 20 },
      ];
    case "tower":
      return [
        { dexId: 17, level: 25, moves: ["wing_attack", "quick_attack", "feather_dance"] },
        { dexId: 130, level: 23, moves: ["bite", "dragon_rage", "thrash"] },
        { dexId: 58, level: 22, moves: ["ember", "bite", "take_down"] },
        { dexId: 64, level: 20, moves: ["psybeam", "recover", "kinesis"] },
        { dexId: aceMid, level: 25 },
      ];
    case "silph":
      return [
        { dexId: 18, level: 37, moves: ["wing_attack", "quick_attack", "feather_dance"] },
        { dexId: 58, level: 38, moves: ["flame_wheel", "take_down", "bite"] },
        { dexId: 102, level: 35, moves: ["confusion", "sleep_powder", "leech_seed"] },
        { dexId: 65, level: 35, moves: ["psychic", "recover", "reflect"] },
        { dexId: aceFinal, level: 40 },
      ];
    case "route22_late":
      return [
        { dexId: 18, level: 47, moves: ["aerial_ace", "wing_attack", "quick_attack"] },
        { dexId: 111, level: 45, moves: ["rock_slide", "take_down", "earthquake"] },
        { dexId: 58, level: 45, moves: ["flamethrower", "take_down", "bite"] },
        { dexId: 102, level: 45, moves: ["solar_beam", "giga_drain", "sleep_powder"] },
        { dexId: 65, level: 47, moves: ["psychic", "calm_mind", "recover"] },
        { dexId: aceFinal, level: 53 },
      ];
  }
}

export interface SpecialBossSpec {
  id: string;
  name: string;
  role: string;
  canonSource: CanonSource;
  team: TrainerMonSpec[];
  prizeMoney: number;
  defeatedText: string;
  setsFlag?: KantoStoryFlag;
  givesItem?: string;
}

export const KANTO_BOSS_TRAINERS: Record<string, SpecialBossSpec> = {
  giovanni_hideout: {
    id: "giovanni_hideout",
    name: "Boss Giovanni",
    role: "Team Rocket Leader",
    canonSource: "frlg",
    team: [
      { dexId: 95, level: 25, moves: ["rock_throw", "bind", "screech", "rage"].map((m) => (m === "rage" ? "tackle" : m)) },
      { dexId: 111, level: 24, moves: ["horn_attack", "stomp", "tail_whip", "scary_face"] },
      { dexId: 115, level: 29, moves: ["mega_punch", "bite", "tail_whip", "leer"] },
    ],
    prizeMoney: 2900,
    setsFlag: "silph_scope_obtained",
    givesItem: "silph-scope",
    defeatedText: "Giovanni: \"What?! You defeated me here?! Take the Silph Scope—we shall meet again at Silph Co.!\"",
  },
  giovanni_silph: {
    id: "giovanni_silph",
    name: "Boss Giovanni",
    role: "Team Rocket Leader",
    canonSource: "frlg",
    team: [
      { dexId: 33, level: 37, moves: ["horn_attack", "double_kick", "poison_sting", "leer"] },
      { dexId: 115, level: 35, moves: ["mega_punch", "bite", "fake_out", "tail_whip"].map((m) => (m === "fake_out" ? "dizzy_punch" : m)).map((m) => (m === "dizzy_punch" ? "headbutt" : m)) },
      { dexId: 111, level: 37, moves: ["rock_slide", "take_down", "scary_face", "stomp"] },
      { dexId: 31, level: 41, moves: ["body_slam", "earthquake", "double_kick", "poison_sting"] },
    ],
    prizeMoney: 4100,
    setsFlag: "silph_co_liberated",
    defeatedText: "Giovanni: \"Blast it all! Team Rocket will retreat from Silph Co.—speak to the Silph President for your Master Ball!\"",
  },
  rocket_admin_warehouse: {
    id: "rocket_admin_warehouse",
    name: "Rocket Admin Gideon",
    role: "Team Rocket Scientist",
    canonSource: "frlg",
    team: [
      { dexId: 100, level: 46, moves: ["thunderbolt", "spark", "screech", "selfdestruct"] },
      { dexId: 101, level: 46, moves: ["thunderbolt", "swift", "light_screen", "explosion"] },
      { dexId: 137, level: 46, moves: ["tri_attack", "psybeam", "recover", "agility"] },
      { dexId: 82, level: 46, moves: ["thunderbolt", "supersonic", "spark", "tri_attack"] },
      { dexId: 89, level: 46, moves: ["sludge_bomb", "acid_armor", "minimize", "toxic"] },
    ],
    prizeMoney: 4800,
    setsFlag: "rocket_warehouse_cleared",
    givesItem: "sapphire",
    defeatedText: "Gideon: \"No! Take the Sapphire back to Celio on One Island! Even without Giovanni, Team Rocket's dream lives on...\"",
  },
  // Anime / Manga themed boss trainers
  aj_unofficial_gym: {
    id: "aj_unofficial_gym",
    name: "Trainer A.J.",
    role: "100-Win Streak Trainer (Anime EP008)",
    canonSource: "anime",
    team: [
      { dexId: 27, level: 22, moves: ["dig", "slash", "defense_curl", "sand_attack"] },
      { dexId: 28, level: 26, moves: ["dig", "slash", "rock_slide", "swords_dance"] },
    ],
    prizeMoney: 1800,
    defeatedText: "A.J.: \"Whoa—my Sandshrew's 98-win streak just met its match! Keep training hard for the Indigo League!\"",
  },
  giselle_pokemon_tech: {
    id: "giselle_pokemon_tech",
    name: "Honor Student Giselle",
    role: "Pokémon Tech Top Rank (Anime EP009)",
    canonSource: "anime",
    team: [
      { dexId: 75, level: 24, moves: ["rock_throw", "magnitude", "defense_curl", "rollout"] },
      { dexId: 104, level: 26, moves: ["bonemerang", "headbutt", "leer", "focus_energy"].map((m) => (m === "focus_energy" ? "dig" : m)) },
    ],
    prizeMoney: 2100,
    defeatedText: "Giselle: \"Hmph! Maybe real field experience beats textbook battle simulators after all.\"",
  },
  p1_champion_anthony: {
    id: "p1_champion_anthony",
    name: "P1 Champ Anthony",
    role: "P1 Grand Prix Titleholder (Anime EP029)",
    canonSource: "anime",
    team: [
      { dexId: 107, level: 38, moves: ["fire_punch", "ice_punch", "thunder_punch", "sky_uppercut"] },
      { dexId: 57, level: 40, moves: ["cross_chop", "karate_chop", "thrash", "seismic_toss"].map((m) => (m === "seismic_toss" ? "low_kick" : m)) },
      { dexId: 68, level: 42, moves: ["cross_chop", "submission", "bulk_up", "rock_slide"] },
    ],
    prizeMoney: 3600,
    defeatedText: "Anthony: \"What a bout! You've won the P1 Grand Prix Championship Belt!\"",
  },
  dark_city_yas_kaz: {
    id: "dark_city_yas_kaz",
    name: "Yas & Kaz",
    role: "Dark City Rival Gyms (Anime EP042)",
    canonSource: "anime",
    team: [
      { dexId: 123, level: 36, moves: ["slash", "wing_attack", "swords_dance", "agility"] },
      { dexId: 125, level: 36, moves: ["thunder_punch", "thunderbolt", "swift", "light_screen"] },
    ],
    prizeMoney: 3200,
    defeatedText: "Yas & Kaz: \"Alright, alright! We'll settle our feud and respect Nurse Joy's Pokémon League inspection!\"",
  },
  new_island_clone_master: {
    id: "new_island_clone_master",
    name: "Mewtwo's Clone Trio",
    role: "New Island Guardian Trial (M01)",
    canonSource: "anime",
    team: [
      { dexId: 3, level: 68, moves: ["solar_beam", "sludge_bomb", "giga_drain", "synthesis"] },
      { dexId: 6, level: 68, moves: ["fire_blast", "dragon_claw", "aerial_ace", "earthquake"] },
      { dexId: 9, level: 68, moves: ["hydro_pump", "ice_beam", "earthquake", "bite"] },
    ],
    prizeMoney: 8000,
    defeatedText: "A telepathic voice echoes across New Island: \"It is what you do with the gift of life that determines who you are...\"",
  },
};
