import { BaseStats, LevelUpMove, MegaFormData, MoveData, PokemonInstance, PokemonType } from "@/types/pokemon";
import { MOVES_DB } from "./moves";
import {
  EvolutionRuleEntry,
  FLYING_MOUNT_DEX_IDS,
  getLevelUpMovesAtLevel,
  KANTO_EVOLUTION_RULES,
  KANTO_MEGA_FORMS,
  KANTO_SEVII_SPECIES,
  STONE_BRANCH_EVOLUTIONS,
  SURFING_MOUNT_DEX_IDS,
} from "./kantoSpecies";

export {
  FLYING_MOUNT_DEX_IDS,
  KANTO_MEGA_FORMS,
  STONE_BRANCH_EVOLUTIONS,
  SURFING_MOUNT_DEX_IDS,
};

export interface SpeciesTemplate {
  dexId: number;
  name: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  baseStats: BaseStats;
  ability: string;
  learnset: string[];
  levelUpMoves?: LevelUpMove[];
  catchRate?: number;
  rarityTier?: "common" | "uncommon" | "rare" | "epic" | "boss";
  megaForm?: MegaFormData;
  canFly?: boolean;
  canSurf?: boolean;
  canDive?: boolean;
}

export const EVOLUTION_RULES: Record<number, EvolutionRuleEntry> = {
  ...KANTO_EVOLUTION_RULES,
};

const OTHER_REGION_SPECIES: Record<number, SpeciesTemplate> = {
  152: { dexId: 152, name: "Chikorita", types: ["Grass"], baseStats: { hp: 45, atk: 49, def: 65, spa: 49, spd: 65, spe: 45 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "moonblast"], catchRate: 45, rarityTier: "rare" },
  155: { dexId: 155, name: "Cyndaquil", types: ["Fire"], baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, ability: "Blaze", learnset: ["tackle", "ember", "flamethrower", "quick_attack"], catchRate: 45, rarityTier: "rare" },
  158: { dexId: 158, name: "Totodile", types: ["Water"], baseStats: { hp: 50, atk: 65, def: 64, spa: 44, spd: 48, spe: 43 }, ability: "Torrent", learnset: ["tackle", "water_gun", "crunch", "ice_beam"], catchRate: 45, rarityTier: "rare", canSurf: true },
  161: { dexId: 161, name: "Sentret", types: ["Normal"], baseStats: { hp: 35, atk: 46, def: 34, spa: 35, spd: 45, spe: 20 }, ability: "Run Away", learnset: ["tackle", "quick_attack", "swords_dance", "crunch"], catchRate: 255, rarityTier: "common" },
  163: { dexId: 163, name: "Hoothoot", types: ["Normal", "Flying"], baseStats: { hp: 60, atk: 30, def: 30, spa: 36, spd: 56, spe: 50 }, ability: "Insomnia", learnset: ["tackle", "brave_bird", "psychic", "moonblast"], catchRate: 255, rarityTier: "common", canFly: true },
  170: { dexId: 170, name: "Chinchou", types: ["Water", "Electric"], baseStats: { hp: 75, atk: 38, def: 38, spa: 56, spd: 56, spe: 67 }, ability: "Volt Absorb", learnset: ["water_gun", "thunderbolt", "surf", "ice_beam"], catchRate: 190, rarityTier: "uncommon", canSurf: true, canDive: true },
  171: { dexId: 171, name: "Lanturn", types: ["Water", "Electric"], baseStats: { hp: 125, atk: 58, def: 58, spa: 76, spd: 76, spe: 67 }, ability: "Volt Absorb", learnset: ["surf", "thunderbolt", "ice_beam", "rain_dance"], catchRate: 75, rarityTier: "rare", canSurf: true, canDive: true },
  179: { dexId: 179, name: "Mareep", types: ["Electric"], baseStats: { hp: 55, atk: 40, def: 40, spa: 65, spd: 45, spe: 35 }, ability: "Static", learnset: ["tackle", "thunderbolt", "electric_terrain", "quick_attack"], catchRate: 235, rarityTier: "common" },
  196: { dexId: 196, name: "Espeon", types: ["Psychic"], baseStats: { hp: 65, atk: 65, def: 60, spa: 130, spd: 95, spe: 110 }, ability: "Magic Bounce", learnset: ["psychic", "shadow_ball", "moonblast", "quick_attack"], catchRate: 45, rarityTier: "rare" },
  208: { dexId: 208, name: "Steelix", types: ["Steel", "Ground"], baseStats: { hp: 75, atk: 85, def: 200, spa: 55, spd: 65, spe: 30 }, ability: "Sturdy", learnset: ["iron_head", "earthquake", "crunch", "swords_dance"], catchRate: 25, rarityTier: "epic" },
  212: { dexId: 212, name: "Scizor", types: ["Bug", "Steel"], baseStats: { hp: 70, atk: 130, def: 100, spa: 55, spd: 80, spe: 65 }, ability: "Technician", learnset: ["iron_head", "quick_attack", "close_combat", "swords_dance"], catchRate: 25, rarityTier: "epic" },
  222: { dexId: 222, name: "Corsola", types: ["Water", "Rock"], baseStats: { hp: 65, atk: 55, def: 95, spa: 65, spd: 95, spe: 35 }, ability: "Natural Cure", learnset: ["water_gun", "surf", "ice_beam", "earthquake"], catchRate: 60, rarityTier: "uncommon", canSurf: true, canDive: true },
  229: { dexId: 229, name: "Houndoom", types: ["Dark", "Fire"], baseStats: { hp: 75, atk: 90, def: 50, spa: 110, spd: 80, spe: 95 }, ability: "Flash Fire", learnset: ["flamethrower", "crunch", "shadow_ball", "sludge_bomb"], catchRate: 45, rarityTier: "epic" },
  246: { dexId: 246, name: "Larvitar", types: ["Rock", "Ground"], baseStats: { hp: 50, atk: 64, def: 50, spa: 45, spd: 50, spe: 41 }, ability: "Guts", learnset: ["tackle", "crunch", "earthquake", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  248: { dexId: 248, name: "Tyranitar", types: ["Rock", "Dark"], baseStats: { hp: 100, atk: 134, def: 110, spa: 95, spd: 100, spe: 61 }, ability: "Sand Stream", learnset: ["crunch", "earthquake", "iron_head", "dragon_claw"], catchRate: 45, rarityTier: "boss" },
  252: { dexId: 252, name: "Treecko", types: ["Grass"], baseStats: { hp: 40, atk: 45, def: 35, spa: 65, spd: 55, spe: 70 }, ability: "Overgrow", learnset: ["quick_attack", "vine_whip", "leaf_blade", "dragon_claw"], catchRate: 45, rarityTier: "rare" },
  255: { dexId: 255, name: "Torchic", types: ["Fire"], baseStats: { hp: 45, atk: 60, def: 40, spa: 70, spd: 50, spe: 45 }, ability: "Blaze", learnset: ["quick_attack", "ember", "flamethrower", "close_combat"], catchRate: 45, rarityTier: "rare" },
  258: { dexId: 258, name: "Mudkip", types: ["Water"], baseStats: { hp: 50, atk: 70, def: 50, spa: 50, spd: 50, spe: 40 }, ability: "Torrent", learnset: ["tackle", "water_gun", "surf", "earthquake"], catchRate: 45, rarityTier: "rare", canSurf: true },
  261: { dexId: 261, name: "Poochyena", types: ["Dark"], baseStats: { hp: 35, atk: 55, def: 35, spa: 30, spd: 30, spe: 35 }, ability: "Quick Feet", learnset: ["tackle", "crunch", "quick_attack", "swords_dance"], catchRate: 255, rarityTier: "common" },
  263: { dexId: 263, name: "Zigzagoon", types: ["Normal"], baseStats: { hp: 38, atk: 30, def: 41, spa: 30, spd: 41, spe: 60 }, ability: "Pickup", learnset: ["tackle", "quick_attack", "surf", "thunderbolt"], catchRate: 255, rarityTier: "common" },
  280: { dexId: 280, name: "Ralts", types: ["Psychic", "Fairy"], baseStats: { hp: 28, atk: 25, def: 25, spa: 45, spd: 35, spe: 40 }, ability: "Trace", learnset: ["psychic", "moonblast", "shadow_ball", "thunderbolt"], catchRate: 235, rarityTier: "uncommon" },
  304: { dexId: 304, name: "Aron", types: ["Steel", "Rock"], baseStats: { hp: 50, atk: 70, def: 100, spa: 40, spd: 40, spe: 30 }, ability: "Sturdy", learnset: ["tackle", "iron_head", "earthquake", "swords_dance"], catchRate: 180, rarityTier: "uncommon" },
  319: { dexId: 319, name: "Sharpedo", types: ["Water", "Dark"], baseStats: { hp: 70, atk: 120, def: 40, spa: 95, spd: 40, spe: 95 }, ability: "Rough Skin", learnset: ["crunch", "surf", "ice_beam", "earthquake"], catchRate: 60, rarityTier: "epic", canSurf: true, canDive: true },
  323: { dexId: 323, name: "Camerupt", types: ["Fire", "Ground"], baseStats: { hp: 70, atk: 100, def: 70, spa: 105, spd: 75, spe: 40 }, ability: "Solid Rock", learnset: ["flamethrower", "earthquake", "sunny_day", "tackle"], catchRate: 150, rarityTier: "epic" },
  328: { dexId: 328, name: "Trapinch", types: ["Ground"], baseStats: { hp: 45, atk: 100, def: 45, spa: 45, spd: 45, spe: 10 }, ability: "Hyper Cutter", learnset: ["earthquake", "crunch", "quick_attack", "swords_dance"], catchRate: 255, rarityTier: "uncommon" },
  366: { dexId: 366, name: "Clamperl", types: ["Water"], baseStats: { hp: 35, atk: 64, def: 85, spa: 74, spd: 55, spe: 32 }, ability: "Shell Armor", learnset: ["water_gun", "surf", "ice_beam", "rain_dance"], catchRate: 255, rarityTier: "uncommon", canSurf: true, canDive: true },
  369: { dexId: 369, name: "Relicanth", types: ["Water", "Rock"], baseStats: { hp: 100, atk: 90, def: 130, spa: 45, spd: 65, spe: 55 }, ability: "Rock Head", learnset: ["surf", "earthquake", "ice_beam", "rain_dance"], catchRate: 25, rarityTier: "rare", canSurf: true, canDive: true },
  371: { dexId: 371, name: "Bagon", types: ["Dragon"], baseStats: { hp: 45, atk: 75, def: 60, spa: 40, spd: 30, spe: 50 }, ability: "Rock Head", learnset: ["dragon_claw", "crunch", "flamethrower", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  376: { dexId: 376, name: "Metagross", types: ["Steel", "Psychic"], baseStats: { hp: 80, atk: 135, def: 130, spa: 95, spd: 90, spe: 70 }, ability: "Clear Body", learnset: ["iron_head", "psychic", "earthquake", "swords_dance"], catchRate: 3, rarityTier: "boss" },
  387: { dexId: 387, name: "Turtwig", types: ["Grass"], baseStats: { hp: 55, atk: 68, def: 64, spa: 45, spd: 55, spe: 31 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "earthquake"], catchRate: 45, rarityTier: "rare" },
  390: { dexId: 390, name: "Chimchar", types: ["Fire"], baseStats: { hp: 44, atk: 58, def: 44, spa: 58, spd: 44, spe: 61 }, ability: "Blaze", learnset: ["tackle", "ember", "flamethrower", "close_combat"], catchRate: 45, rarityTier: "rare" },
  393: { dexId: 393, name: "Piplup", types: ["Water"], baseStats: { hp: 53, atk: 51, def: 53, spa: 61, spd: 56, spe: 40 }, ability: "Torrent", learnset: ["tackle", "water_gun", "surf", "ice_beam"], catchRate: 45, rarityTier: "rare", canSurf: true },
  396: { dexId: 396, name: "Starly", types: ["Normal", "Flying"], baseStats: { hp: 40, atk: 55, def: 30, spa: 30, spd: 30, spe: 60 }, ability: "Keen Eye", learnset: ["tackle", "quick_attack", "brave_bird", "close_combat"], catchRate: 255, rarityTier: "common", canFly: true },
  403: { dexId: 403, name: "Shinx", types: ["Electric"], baseStats: { hp: 45, atk: 65, def: 34, spa: 40, spd: 34, spe: 45 }, ability: "Intimidate", learnset: ["tackle", "thunderbolt", "crunch", "electric_terrain"], catchRate: 235, rarityTier: "common" },
  443: { dexId: 443, name: "Gible", types: ["Dragon", "Ground"], baseStats: { hp: 58, atk: 70, def: 45, spa: 40, spd: 45, spe: 42 }, ability: "Rough Skin", learnset: ["dragon_claw", "earthquake", "crunch", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  445: { dexId: 445, name: "Garchomp", types: ["Dragon", "Ground"], baseStats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 }, ability: "Rough Skin", learnset: ["dragon_claw", "earthquake", "crunch", "swords_dance"], catchRate: 45, rarityTier: "boss" },
  447: { dexId: 447, name: "Riolu", types: ["Fighting"], baseStats: { hp: 40, atk: 70, def: 40, spa: 35, spd: 40, spe: 60 }, ability: "Inner Focus", learnset: ["quick_attack", "close_combat", "iron_head", "swords_dance"], catchRate: 75, rarityTier: "rare" },
  457: { dexId: 457, name: "Lumineon", types: ["Water"], baseStats: { hp: 69, atk: 69, def: 76, spa: 69, spd: 86, spe: 91 }, ability: "Swift Swim", learnset: ["surf", "ice_beam", "rain_dance", "quick_attack"], catchRate: 75, rarityTier: "uncommon", canSurf: true, canDive: true },
  459: { dexId: 459, name: "Snover", types: ["Grass", "Ice"], baseStats: { hp: 60, atk: 62, def: 50, spa: 62, spd: 60, spe: 40 }, ability: "Snow Warning", learnset: ["vine_whip", "ice_beam", "leaf_blade", "earthquake"], catchRate: 120, rarityTier: "uncommon" },
  461: { dexId: 461, name: "Weavile", types: ["Dark", "Ice"], baseStats: { hp: 70, atk: 120, def: 65, spa: 45, spd: 85, spe: 125 }, ability: "Pressure", learnset: ["ice_beam", "crunch", "swords_dance", "quick_attack"], catchRate: 45, rarityTier: "epic" },
  479: { dexId: 479, name: "Rotom", types: ["Electric", "Ghost"], baseStats: { hp: 50, atk: 50, def: 77, spa: 95, spd: 77, spe: 91 }, ability: "Levitate", learnset: ["thunderbolt", "shadow_ball", "electric_terrain", "psychic"], catchRate: 45, rarityTier: "rare" },
  495: { dexId: 495, name: "Snivy", types: ["Grass"], baseStats: { hp: 45, atk: 45, def: 55, spa: 45, spd: 55, spe: 63 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "quick_attack"], catchRate: 45, rarityTier: "rare" },
  498: { dexId: 498, name: "Tepig", types: ["Fire"], baseStats: { hp: 65, atk: 63, def: 45, spa: 45, spd: 45, spe: 45 }, ability: "Blaze", learnset: ["tackle", "ember", "flamethrower", "close_combat"], catchRate: 45, rarityTier: "rare" },
  501: { dexId: 501, name: "Oshawott", types: ["Water"], baseStats: { hp: 55, atk: 55, def: 45, spa: 63, spd: 45, spe: 45 }, ability: "Torrent", learnset: ["tackle", "water_gun", "surf", "ice_beam"], catchRate: 45, rarityTier: "rare", canSurf: true },
  504: { dexId: 504, name: "Patrat", types: ["Normal"], baseStats: { hp: 45, atk: 55, def: 39, spa: 35, spd: 39, spe: 42 }, ability: "Run Away", learnset: ["tackle", "crunch", "quick_attack", "swords_dance"], catchRate: 255, rarityTier: "common" },
  506: { dexId: 506, name: "Lillipup", types: ["Normal"], baseStats: { hp: 45, atk: 60, def: 45, spa: 25, spd: 45, spe: 55 }, ability: "Pickup", learnset: ["tackle", "crunch", "quick_attack", "iron_head"], catchRate: 255, rarityTier: "common" },
  529: { dexId: 529, name: "Drilbur", types: ["Ground"], baseStats: { hp: 60, atk: 85, def: 40, spa: 30, spd: 45, spe: 68 }, ability: "Sand Rush", learnset: ["earthquake", "iron_head", "swords_dance", "tackle"], catchRate: 120, rarityTier: "uncommon" },
  551: { dexId: 551, name: "Sandile", types: ["Ground", "Dark"], baseStats: { hp: 50, atk: 72, def: 35, spa: 35, spd: 35, spe: 65 }, ability: "Intimidate", learnset: ["crunch", "earthquake", "swords_dance", "tackle"], catchRate: 180, rarityTier: "uncommon" },
  570: { dexId: 570, name: "Zorua", types: ["Dark"], baseStats: { hp: 40, atk: 65, def: 40, spa: 80, spd: 40, spe: 65 }, ability: "Illusion", learnset: ["crunch", "shadow_ball", "flamethrower", "quick_attack"], catchRate: 75, rarityTier: "rare" },
  609: { dexId: 609, name: "Chandelure", types: ["Ghost", "Fire"], baseStats: { hp: 60, atk: 55, def: 90, spa: 145, spd: 90, spe: 80 }, ability: "Flash Fire", learnset: ["flamethrower", "shadow_ball", "psychic", "sunny_day"], catchRate: 45, rarityTier: "epic" },
  633: { dexId: 633, name: "Deino", types: ["Dark", "Dragon"], baseStats: { hp: 52, atk: 65, def: 50, spa: 45, spd: 50, spe: 38 }, ability: "Hustle", learnset: ["crunch", "dragon_claw", "tackle", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  635: { dexId: 635, name: "Hydreigon", types: ["Dark", "Dragon"], baseStats: { hp: 92, atk: 105, def: 90, spa: 125, spd: 90, spe: 98 }, ability: "Levitate", learnset: ["dragon_claw", "crunch", "flamethrower", "surf"], catchRate: 45, rarityTier: "boss" },
  650: { dexId: 650, name: "Chespin", types: ["Grass"], baseStats: { hp: 56, atk: 61, def: 65, spa: 48, spd: 45, spe: 38 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "close_combat"], catchRate: 45, rarityTier: "rare" },
  653: { dexId: 653, name: "Fennekin", types: ["Fire"], baseStats: { hp: 40, atk: 45, def: 40, spa: 62, spd: 60, spe: 60 }, ability: "Blaze", learnset: ["tackle", "ember", "flamethrower", "psychic"], catchRate: 45, rarityTier: "rare" },
  656: { dexId: 656, name: "Froakie", types: ["Water"], baseStats: { hp: 41, atk: 56, def: 40, spa: 62, spd: 44, spe: 71 }, ability: "Protean", learnset: ["quick_attack", "water_gun", "surf", "ice_beam"], catchRate: 45, rarityTier: "rare", canSurf: true },
  658: { dexId: 658, name: "Greninja", types: ["Water", "Dark"], baseStats: { hp: 72, atk: 95, def: 67, spa: 103, spd: 71, spe: 122 }, ability: "Protean", learnset: ["surf", "crunch", "ice_beam", "quick_attack"], catchRate: 45, rarityTier: "epic", canSurf: true },
  661: { dexId: 661, name: "Fletchling", types: ["Normal", "Flying"], baseStats: { hp: 45, atk: 50, def: 43, spa: 40, spd: 38, spe: 62 }, ability: "Big Pecks", learnset: ["tackle", "quick_attack", "brave_bird", "ember"], catchRate: 255, rarityTier: "common", canFly: true },
  669: { dexId: 669, name: "Flabebe", types: ["Fairy"], baseStats: { hp: 44, atk: 38, def: 39, spa: 61, spd: 79, spe: 42 }, ability: "Flower Veil", learnset: ["moonblast", "vine_whip", "psychic", "sunny_day"], catchRate: 225, rarityTier: "common" },
  679: { dexId: 679, name: "Honedge", types: ["Steel", "Ghost"], baseStats: { hp: 45, atk: 80, def: 100, spa: 35, spd: 37, spe: 28 }, ability: "No Guard", learnset: ["iron_head", "shadow_ball", "swords_dance", "quick_attack"], catchRate: 180, rarityTier: "uncommon" },
  691: { dexId: 691, name: "Dragalge", types: ["Poison", "Dragon"], baseStats: { hp: 65, atk: 75, def: 90, spa: 97, spd: 123, spe: 44 }, ability: "Poison Point", learnset: ["sludge_bomb", "dragon_claw", "surf", "shadow_ball"], catchRate: 55, rarityTier: "rare", canSurf: true, canDive: true },
  696: { dexId: 696, name: "Tyrunt", types: ["Rock", "Dragon"], baseStats: { hp: 58, atk: 89, def: 77, spa: 45, spd: 45, spe: 48 }, ability: "Strong Jaw", learnset: ["crunch", "dragon_claw", "earthquake", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  700: { dexId: 700, name: "Sylveon", types: ["Fairy"], baseStats: { hp: 95, atk: 65, def: 65, spa: 110, spd: 130, spe: 60 }, ability: "Pixilate", learnset: ["moonblast", "psychic", "shadow_ball", "quick_attack"], catchRate: 45, rarityTier: "epic" },
  704: { dexId: 704, name: "Goomy", types: ["Dragon"], baseStats: { hp: 45, atk: 50, def: 35, spa: 55, spd: 75, spe: 40 }, ability: "Sap Sipper", learnset: ["dragon_claw", "water_gun", "sludge_bomb", "thunderbolt"], catchRate: 45, rarityTier: "rare" },
  722: { dexId: 722, name: "Rowlet", types: ["Grass", "Flying"], baseStats: { hp: 68, atk: 55, def: 55, spa: 50, spd: 50, spe: 42 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "brave_bird"], catchRate: 45, rarityTier: "rare", canFly: true },
  725: { dexId: 725, name: "Litten", types: ["Fire"], baseStats: { hp: 45, atk: 65, def: 40, spa: 60, spd: 40, spe: 70 }, ability: "Intimidate", learnset: ["tackle", "ember", "flamethrower", "crunch"], catchRate: 45, rarityTier: "rare" },
  728: { dexId: 728, name: "Popplio", types: ["Water"], baseStats: { hp: 50, atk: 54, def: 54, spa: 66, spd: 56, spe: 40 }, ability: "Torrent", learnset: ["tackle", "water_gun", "surf", "moonblast"], catchRate: 45, rarityTier: "rare", canSurf: true },
  731: { dexId: 731, name: "Pikipek", types: ["Normal", "Flying"], baseStats: { hp: 35, atk: 75, def: 30, spa: 30, spd: 30, spe: 65 }, ability: "Keen Eye", learnset: ["tackle", "brave_bird", "quick_attack", "swords_dance"], catchRate: 255, rarityTier: "common", canFly: true },
  742: { dexId: 742, name: "Cutiefly", types: ["Bug", "Fairy"], baseStats: { hp: 40, atk: 45, def: 40, spa: 55, spd: 40, spe: 84 }, ability: "Shield Dust", learnset: ["moonblast", "psychic", "quick_attack", "sunny_day"], catchRate: 190, rarityTier: "common" },
  744: { dexId: 744, name: "Rockruff", types: ["Rock"], baseStats: { hp: 45, atk: 65, def: 40, spa: 30, spd: 40, spe: 60 }, ability: "Keen Eye", learnset: ["tackle", "crunch", "iron_head", "swords_dance"], catchRate: 190, rarityTier: "uncommon" },
  757: { dexId: 757, name: "Salandit", types: ["Poison", "Fire"], baseStats: { hp: 48, atk: 44, def: 40, spa: 71, spd: 40, spe: 77 }, ability: "Corrosion", learnset: ["ember", "sludge_bomb", "flamethrower", "dragon_claw"], catchRate: 120, rarityTier: "uncommon" },
  768: { dexId: 768, name: "Golisopod", types: ["Bug", "Water"], baseStats: { hp: 75, atk: 125, def: 140, spa: 60, spd: 90, spe: 40 }, ability: "Emergency Exit", learnset: ["surf", "close_combat", "iron_head", "swords_dance"], catchRate: 45, rarityTier: "epic", canSurf: true },
  778: { dexId: 778, name: "Mimikyu", types: ["Ghost", "Fairy"], baseStats: { hp: 55, atk: 90, def: 80, spa: 50, spd: 105, spe: 96 }, ability: "Disguise", learnset: ["shadow_ball", "moonblast", "swords_dance", "crunch"], catchRate: 45, rarityTier: "rare" },
  782: { dexId: 782, name: "Jangmo-o", types: ["Dragon"], baseStats: { hp: 45, atk: 55, def: 65, spa: 45, spd: 45, spe: 45 }, ability: "Bulletproof", learnset: ["dragon_claw", "close_combat", "iron_head", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  810: { dexId: 810, name: "Grookey", types: ["Grass"], baseStats: { hp: 50, atk: 65, def: 50, spa: 40, spd: 40, spe: 65 }, ability: "Overgrow", learnset: ["tackle", "vine_whip", "leaf_blade", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  813: { dexId: 813, name: "Scorbunny", types: ["Fire"], baseStats: { hp: 50, atk: 71, def: 40, spa: 40, spd: 40, spe: 69 }, ability: "Libero", learnset: ["quick_attack", "ember", "flamethrower", "close_combat"], catchRate: 45, rarityTier: "rare" },
  816: { dexId: 816, name: "Sobble", types: ["Water"], baseStats: { hp: 50, atk: 40, def: 40, spa: 70, spd: 40, spe: 70 }, ability: "Torrent", learnset: ["tackle", "water_gun", "surf", "ice_beam"], catchRate: 45, rarityTier: "rare", canSurf: true },
  819: { dexId: 819, name: "Skwovet", types: ["Normal"], baseStats: { hp: 70, atk: 55, def: 55, spa: 35, spd: 35, spe: 25 }, ability: "Cheek Pouch", learnset: ["tackle", "crunch", "earthquake", "swords_dance"], catchRate: 255, rarityTier: "common" },
  821: { dexId: 821, name: "Rookidee", types: ["Flying"], baseStats: { hp: 38, atk: 47, def: 35, spa: 33, spd: 35, spe: 57 }, ability: "Keen Eye", learnset: ["tackle", "brave_bird", "quick_attack", "iron_head"], catchRate: 255, rarityTier: "common", canFly: true },
  823: { dexId: 823, name: "Corviknight", types: ["Flying", "Steel"], baseStats: { hp: 98, atk: 87, def: 105, spa: 53, spd: 85, spe: 67 }, ability: "Pressure", learnset: ["brave_bird", "iron_head", "close_combat", "swords_dance"], catchRate: 45, rarityTier: "epic", canFly: true },
  835: { dexId: 835, name: "Yamper", types: ["Electric"], baseStats: { hp: 59, atk: 45, def: 50, spa: 40, spd: 50, spe: 26 }, ability: "Ball Fetch", learnset: ["tackle", "thunderbolt", "crunch", "electric_terrain"], catchRate: 255, rarityTier: "common" },
  848: { dexId: 848, name: "Toxel", types: ["Electric", "Poison"], baseStats: { hp: 40, atk: 38, def: 35, spa: 54, spd: 35, spe: 40 }, ability: "Static", learnset: ["thunderbolt", "sludge_bomb", "quick_attack", "electric_terrain"], catchRate: 75, rarityTier: "uncommon" },
  859: { dexId: 859, name: "Impidimp", types: ["Dark", "Fairy"], baseStats: { hp: 45, atk: 45, def: 30, spa: 55, spd: 40, spe: 50 }, ability: "Prankster", learnset: ["crunch", "moonblast", "quick_attack", "swords_dance"], catchRate: 255, rarityTier: "uncommon" },
  879: { dexId: 879, name: "Copperajah", types: ["Steel"], baseStats: { hp: 122, atk: 130, def: 69, spa: 80, spd: 69, spe: 30 }, ability: "Sheer Force", learnset: ["iron_head", "earthquake", "close_combat", "swords_dance"], catchRate: 90, rarityTier: "epic" },
  884: { dexId: 884, name: "Duraludon", types: ["Steel", "Dragon"], baseStats: { hp: 70, atk: 95, def: 115, spa: 120, spd: 50, spe: 85 }, ability: "Light Metal", learnset: ["iron_head", "dragon_claw", "thunderbolt", "flamethrower"], catchRate: 45, rarityTier: "boss" },
  885: { dexId: 885, name: "Dreepy", types: ["Dragon", "Ghost"], baseStats: { hp: 28, atk: 60, def: 30, spa: 40, spd: 30, spe: 82 }, ability: "Clear Body", learnset: ["dragon_claw", "shadow_ball", "quick_attack", "surf"], catchRate: 45, rarityTier: "rare" },
  906: { dexId: 906, name: "Sprigatito", types: ["Grass"], baseStats: { hp: 40, atk: 61, def: 54, spa: 45, spd: 45, spe: 65 }, ability: "Protean", learnset: ["quick_attack", "vine_whip", "leaf_blade", "crunch"], catchRate: 45, rarityTier: "rare" },
  909: { dexId: 909, name: "Fuecoco", types: ["Fire"], baseStats: { hp: 67, atk: 45, def: 59, spa: 63, spd: 40, spe: 36 }, ability: "Unaware", learnset: ["tackle", "ember", "flamethrower", "shadow_ball"], catchRate: 45, rarityTier: "rare" },
  912: { dexId: 912, name: "Quaxly", types: ["Water"], baseStats: { hp: 55, atk: 65, def: 45, spa: 50, spd: 45, spe: 50 }, ability: "Moxie", learnset: ["tackle", "water_gun", "surf", "close_combat"], catchRate: 45, rarityTier: "rare", canSurf: true },
  915: { dexId: 915, name: "Lechonk", types: ["Normal"], baseStats: { hp: 54, atk: 45, def: 40, spa: 35, spd: 45, spe: 35 }, ability: "Gluttony", learnset: ["tackle", "crunch", "earthquake", "swords_dance"], catchRate: 255, rarityTier: "common" },
  921: { dexId: 921, name: "Pawmi", types: ["Electric"], baseStats: { hp: 45, atk: 50, def: 20, spa: 40, spd: 25, spe: 60 }, ability: "Static", learnset: ["quick_attack", "thunderbolt", "close_combat", "electric_terrain"], catchRate: 190, rarityTier: "common" },
  935: { dexId: 935, name: "Charcadet", types: ["Fire"], baseStats: { hp: 40, atk: 50, def: 40, spa: 50, spd: 40, spe: 35 }, ability: "Flash Fire", learnset: ["ember", "flamethrower", "shadow_ball", "close_combat"], catchRate: 90, rarityTier: "uncommon" },
  957: { dexId: 957, name: "Tinkatink", types: ["Fairy", "Steel"], baseStats: { hp: 50, atk: 45, def: 45, spa: 35, spd: 64, spe: 58 }, ability: "Mold Breaker", learnset: ["moonblast", "iron_head", "swords_dance", "tackle"], catchRate: 190, rarityTier: "uncommon" },
  959: { dexId: 959, name: "Tinkaton", types: ["Fairy", "Steel"], baseStats: { hp: 85, atk: 75, def: 77, spa: 70, spd: 105, spe: 94 }, ability: "Mold Breaker", learnset: ["iron_head", "moonblast", "close_combat", "swords_dance"], catchRate: 45, rarityTier: "epic" },
  977: { dexId: 977, name: "Dondozo", types: ["Water"], baseStats: { hp: 150, atk: 100, def: 115, spa: 65, spd: 65, spe: 35 }, ability: "Unaware", learnset: ["surf", "earthquake", "crunch", "ice_beam"], catchRate: 25, rarityTier: "epic", canSurf: true, canDive: true },
  996: { dexId: 996, name: "Frigibax", types: ["Dragon", "Ice"], baseStats: { hp: 65, atk: 75, def: 45, spa: 35, spd: 45, spe: 55 }, ability: "Thermal Exchange", learnset: ["dragon_claw", "ice_beam", "crunch", "swords_dance"], catchRate: 45, rarityTier: "rare" },
  998: { dexId: 998, name: "Baxcalibur", types: ["Dragon", "Ice"], baseStats: { hp: 115, atk: 145, def: 92, spa: 75, spd: 86, spe: 87 }, ability: "Thermal Exchange", learnset: ["dragon_claw", "ice_beam", "earthquake", "crunch"], catchRate: 10, rarityTier: "boss" },
};

const kantoConverted: Record<number, SpeciesTemplate> = Object.fromEntries(
  Object.values(KANTO_SEVII_SPECIES).map((entry) => [
    entry.dexId,
    {
      dexId: entry.dexId,
      name: entry.name,
      types: entry.types,
      baseStats: entry.baseStats,
      ability: entry.ability,
      learnset: entry.levelUpMoves.slice(-4).map((m) => m.moveId),
      levelUpMoves: entry.levelUpMoves,
      catchRate: entry.catchRate,
      rarityTier: entry.rarityTier,
      megaForm: KANTO_MEGA_FORMS[entry.dexId],
      canFly: entry.canFly,
      canSurf: entry.canSurf,
      canDive: entry.canDive,
    },
  ])
);

export const SPECIES_CATALOG: Record<number, SpeciesTemplate> = {
  ...OTHER_REGION_SPECIES,
  ...kantoConverted,
};

const NATURES = ["Adamant", "Modest", "Jolly", "Timid", "Brave", "Bold", "Calm", "Hardy"];

export function getPokemonSpriteUrl(dexId: number, shiny = false): string {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${dexId}.png`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${dexId}.png`;
}

export function getSpeciesCatchRate(dexId: number): number {
  const entry = SPECIES_CATALOG[dexId];
  if (entry?.catchRate !== undefined) return entry.catchRate;
  return 120;
}

export function getShinyOdds(dexId: number, shinyCharm = false): number {
  const tier = SPECIES_CATALOG[dexId]?.rarityTier;
  const base =
    tier === "boss"
      ? 1 / 256
      : tier === "epic"
      ? 1 / 320
      : tier === "rare"
      ? 1 / 400
      : 1 / 512;
  return shinyCharm ? Math.min(0.05, base * 4) : base;
}

export function getSpeciesTemplate(dexId: number): SpeciesTemplate {
  if (SPECIES_CATALOG[dexId]) {
    return SPECIES_CATALOG[dexId];
  }
  return {
    dexId,
    name: `Pokemon #${dexId}`,
    types: ["Normal"],
    baseStats: { hp: 65, atk: 65, def: 65, spa: 65, spd: 65, spe: 65 },
    ability: "Pressure",
    learnset: ["tackle", "quick_attack", "flamethrower", "thunderbolt"],
    catchRate: 120,
    rarityTier: "uncommon",
  };
}

export function calcMaxHp(baseHp: number, iv: number, ev: number, level: number): number {
  return Math.floor(((2 * baseHp + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
}

export function canPokemonFly(mon: PokemonInstance): boolean {
  if (FLYING_MOUNT_DEX_IDS.has(mon.dexId)) return true;
  if (mon.types.includes("Flying")) return true;
  return mon.moves.some((m) => m.id === "fly");
}

export function canPokemonSurf(mon: PokemonInstance): boolean {
  if (SURFING_MOUNT_DEX_IDS.has(mon.dexId)) return true;
  if (mon.types.includes("Water")) return true;
  return mon.moves.some((m) => m.id === "surf");
}

export function createPokemonInstance(
  dexId: number,
  level = 5,
  options?: {
    shinyCharm?: boolean;
    forceShiny?: boolean;
    nickname?: string;
    customMoveIds?: string[];
    heldItem?: string;
  }
): PokemonInstance {
  const template = getSpeciesTemplate(dexId);
  const ivs: BaseStats = {
    hp: Math.floor(Math.random() * 32),
    atk: Math.floor(Math.random() * 32),
    def: Math.floor(Math.random() * 32),
    spa: Math.floor(Math.random() * 32),
    spd: Math.floor(Math.random() * 32),
    spe: Math.floor(Math.random() * 32),
  };
  const evs: BaseStats = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
  const maxHp = calcMaxHp(template.baseStats.hp, ivs.hp, evs.hp, level);
  const shinyOdds = getShinyOdds(dexId, Boolean(options?.shinyCharm));
  const shiny = options?.forceShiny ?? Math.random() < shinyOdds;

  let moveIds: string[];
  if (options?.customMoveIds && options.customMoveIds.length > 0) {
    moveIds = options.customMoveIds.slice(0, 4);
  } else if (template.levelUpMoves && template.levelUpMoves.length > 0) {
    moveIds = getLevelUpMovesAtLevel(dexId, level);
  } else {
    moveIds = template.learnset.slice(0, 4);
  }

  const moves: MoveData[] = moveIds.map((id) => MOVES_DB[id] || MOVES_DB.tackle);

  return {
    uid: `${dexId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dexId,
    speciesName: template.name,
    nickname: options?.nickname || template.name,
    types: template.types,
    teraType: template.types[0],
    level,
    exp: 0,
    nextLevelExp: level * level * 10,
    shiny,
    ability: template.ability,
    heldItem: options?.heldItem || "None",
    nature: NATURES[Math.floor(Math.random() * NATURES.length)],
    baseStats: template.baseStats,
    ivs,
    evs,
    currentHp: maxHp,
    maxHp,
    status: "none",
    moves,
    cosmetics: {
      ballSeal: "none",
      ribbon: "none",
      accessory: "none",
      teraAura: false,
    },
    friendship: 70,
    catchRate: getSpeciesCatchRate(dexId),
  };
}
