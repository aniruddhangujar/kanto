export type PokemonType =
  | "Normal"
  | "Fire"
  | "Water"
  | "Grass"
  | "Electric"
  | "Ice"
  | "Fighting"
  | "Poison"
  | "Ground"
  | "Flying"
  | "Psychic"
  | "Bug"
  | "Rock"
  | "Ghost"
  | "Dragon"
  | "Dark"
  | "Steel"
  | "Fairy";

export type MoveCategory = "Physical" | "Special" | "Status";

export type StatusCondition = "none" | "burn" | "paralysis" | "poison" | "sleep" | "freeze";

export type WeatherType = "none" | "sun" | "rain" | "sandstorm" | "snow";
export type TerrainType = "none" | "electric" | "grassy" | "misty" | "psychic";
export type BattleGimmick = "none" | "mega" | "zmove" | "dynamax" | "tera";

export type CanonSource = "frlg" | "anime" | "manga" | "expanded";

export type EncounterMethod =
  | "walk"
  | "cave"
  | "surf"
  | "old_rod"
  | "good_rod"
  | "super_rod"
  | "rock_smash"
  | "underwater"
  | "static"
  | "gift"
  | "trade"
  | "fossil";

export type OverworldTraversalMode = "walk" | "run" | "bike" | "surf" | "fly" | "dive";

export interface MoveData {
  id: string;
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  pp: number;
  priority?: number;
  target?: "single" | "self" | "all_foes" | "all_adjacent" | "field";
  statusEffect?: {
    condition: StatusCondition;
    chance: number;
  };
  weatherEffect?: WeatherType;
  terrainEffect?: TerrainType;
  statChange?: {
    target: "self" | "foe";
    stat: "atk" | "def" | "spa" | "spd" | "spe";
    stages: number;
    chance?: number;
  };
  drainPct?: number;
  recoilPct?: number;
  healSelfPct?: number;
  flinchChance?: number;
  highCrit?: boolean;
  ohko?: boolean;
  generation?: number;
  tmNumber?: string;
  hmNumber?: string;
  fieldEffect?: HMType;
  description: string;
}

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface LevelUpMove {
  level: number;
  moveId: string;
}

export interface MegaFormData {
  formId: string;
  name: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  baseStats: BaseStats;
  ability: string;
  megaStoneName: string;
  spriteDexId?: number;
}

export interface PokemonCosmetics {
  ballSeal: "none" | "sparkle" | "flame" | "sakura" | "thunder" | "heart";
  ribbon: "none" | "champion" | "effort" | "footprint" | "royal";
  accessory: "none" | "crown" | "sunglasses" | "scarf" | "bowtie";
  teraAura: boolean;
}

export interface PokemonInstance {
  uid: string;
  dexId: number;
  speciesName: string;
  nickname: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  teraType: PokemonType;
  level: number;
  exp: number;
  nextLevelExp: number;
  shiny: boolean;
  ability: string;
  heldItem: string;
  nature: string;
  baseStats: BaseStats;
  ivs: BaseStats;
  evs: BaseStats;
  currentHp: number;
  maxHp: number;
  status: StatusCondition;
  moves: MoveData[];
  cosmetics: PokemonCosmetics;
  friendship: number;
  catchRate?: number;
  fainted?: boolean;
  formId?: string;
  megaFormActive?: boolean;
  originalSpeciesName?: string;
  originalTypes?: [PokemonType] | [PokemonType, PokemonType];
  originalBaseStats?: BaseStats;
  originalAbility?: string;
}

export type RegionId =
  | "kanto"
  | "johto"
  | "hoenn"
  | "sinnoh"
  | "unova"
  | "kalos"
  | "alola"
  | "galar"
  | "paldea";

export type HMType =
  | "Cut"
  | "Fly"
  | "Surf"
  | "Strength"
  | "Flash"
  | "Rock Smash"
  | "Waterfall"
  | "Dive";

export interface GymInfo {
  id: string;
  name: string;
  leader: string;
  badge: string;
  type: PokemonType;
  aceDexId: number;
  level: number;
  hmUnlock?: HMType;
  tmReward?: string;
  zoneId?: string;
}

export interface EliteFourMember {
  name: string;
  type: PokemonType;
  aceDexId: number;
  level: number;
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  generation: number;
  starterTown: string;
  routeName: string;
  gymName: string;
  gymLeader: string;
  gymBadge: string;
  gymAceDexId: number;
  championName: string;
  championAceDexId: number;
  starters: [number, number, number];
  wildPool: number[];
  gyms?: GymInfo[];
  eliteFour?: EliteFourMember[];
  theme: {
    skyColor: number;
    grassColor: number;
    accentColor: string;
    ambientParticle: string;
  };
}

export type TrainerHairStyle =
  | "spiky"
  | "bob"
  | "ponytail"
  | "cap_tuck"
  | "long"
  | "twin_tails"
  | "side_swept"
  | "parted"
  | "braid";

export type TrainerHatStyle =
  | "none"
  | "red_cap"
  | "ash_cap"
  | "leaf_hat"
  | "straw_hat"
  | "beanie"
  | "sunhat"
  | "bandana"
  | "beret"
  | "visor"
  | "goggles_cap"
  | "ribbon"
  | "headphones"
  | "crown";

export type TrainerOutfitStyle =
  | "kanto_vest"
  | "indigo_jacket"
  | "hoodie"
  | "tunic_skirt"
  | "academy_blazer"
  | "ranger_coat"
  | "lab_coat"
  | "kimono"
  | "ace_trench"
  | "athletic_jersey";

export type TrainerBagStyle =
  | "backpack"
  | "satchel"
  | "duffel"
  | "waist_pack"
  | "pokeball_belt";

export type TrainerAccessory =
  | "none"
  | "scarf"
  | "glasses"
  | "shades"
  | "cape"
  | "gloves"
  | "mega_ring"
  | "pendant"
  | "suspenders";

export interface TrainerCustomization {
  name: string;
  presetId?: string;
  canonOrigin?: "game" | "anime" | "manga" | "custom";
  skin: string;
  hairStyle: TrainerHairStyle;
  hairColor: string;
  hat: TrainerHatStyle;
  hatColor?: string;
  outfitStyle?: TrainerOutfitStyle;
  outfit: string;
  accentColor?: string;
  pantsColor?: string;
  bag: TrainerBagStyle;
  shoes: string;
  accessory?: TrainerAccessory;
  eyeColor?: string;
  cheekMarks?: boolean;
}

export interface QoLSettings {
  expShare: boolean;
  portablePC: boolean;
  ivEvViewer: boolean;
  shinyCharm: boolean;
  randomizer: boolean;
  nuzlocke: boolean;
  battleGimmick: BattleGimmick;
  followingEnabled?: boolean;
}

export interface InventoryBag {
  pokeball: number;
  greatball: number;
  ultraball: number;
  potion: number;
  superPotion: number;
  linkingCord: number;
  rareCandy: number;
}

export type KantoStoryFlag =
  | "received_starter"
  | "got_oaks_parcel"
  | "delivered_oaks_parcel"
  | "received_pokedex"
  | "rival_pallet_defeated"
  | "brock_defeated"
  | "mt_moon_fossil_chosen"
  | "misty_defeated"
  | "helped_bill"
  | "ss_anne_cut_obtained"
  | "surge_defeated"
  | "flash_obtained"
  | "erika_defeated"
  | "rocket_hideout_cleared"
  | "silph_scope_obtained"
  | "pokemon_tower_cleared"
  | "poke_flute_obtained"
  | "tea_given_to_guard"
  | "silph_co_liberated"
  | "sabrina_defeated"
  | "safari_surf_obtained"
  | "gold_teeth_returned"
  | "koga_defeated"
  | "secret_key_found"
  | "blaine_defeated"
  | "tri_pass_obtained"
  | "sevii_lostelle_rescued"
  | "giovanni_viridian_defeated"
  | "hall_of_fame"
  | "national_dex_unlocked"
  | "rainbow_pass_obtained"
  | "ruby_delivered"
  | "lorelei_icefall_cleared"
  | "rocket_warehouse_cleared"
  | "sapphire_delivered"
  | "network_machine_complete"
  | "cerulean_cave_unlocked"
  | "new_island_invitation";
