"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { REGIONS, REGION_LIST, getRegionGyms, getRegionEliteFour } from "@/data/regions";
import {
  canPokemonFly,
  canPokemonSurf,
  createPokemonInstance,
} from "@/data/pokemonCatalog";
import {
  checkBuildingAccess,
  DiveSpot,
  DynamaxDen,
  getRegionZones,
  rollEncounterByMethod,
  rollWildEncounter,
  StaticEncounter,
  TrainerTeamMember,
  WorldBuilding,
  WorldNpc,
  WorldObstacle,
  WorldTreasure,
} from "@/data/worldMaps";
import {
  getChampionBlueTeam,
  KANTO_GYM_LEADERS,
} from "@/data/kanto/kantoTrainers";
import {
  LEGACY_SAVE_KEY_V1,
  migrateSaveData,
  SAVE_KEY_V2,
} from "@/data/saveMigration";
import { MOVES_DB } from "@/data/moves";
import { ITEM_BY_ID, DEFAULT_BAG, BagInventory } from "@/data/items";
import { DEFAULT_TRAINER } from "@/data/trainerPresets";
import { chiptune } from "@/audio/chiptune";
import {
  EncounterMethod,
  HMType,
  KantoStoryFlag,
  PokemonInstance,
  QoLSettings,
  RegionId,
  RegionInfo,
  TrainerCustomization,
} from "@/types/pokemon";
import RegionSelector from "@/components/RegionSelector";
import PhaserOverworld, { OnlinePlayer } from "@/components/PhaserOverworld";
import TrainerCustomizer from "@/components/TrainerCustomizer";
import BattleModal from "@/components/BattleModal";
import PartyAndPCModal from "@/components/PartyAndPCModal";
import PokedexModal from "@/components/PokedexModal";
import { BagAndMartModal } from "@/components/BagAndMartModal";
import { TownMapModal } from "@/components/TownMapModal";
import { DaycareAndMiniGamesModal } from "@/components/DaycareAndMiniGamesModal";
import { PauseAction, PauseMenuModal } from "@/components/PauseMenuModal";
import { ChatMessage, YCommModal } from "@/components/YCommModal";
import { Menu, Radio, Award, Sparkles, MessageSquare, Ship, X } from "lucide-react";

type ActiveModal =
  | "none"
  | "pause"
  | "trainer"
  | "party"
  | "pokedex"
  | "bag"
  | "mart"
  | "map"
  | "daycare"
  | "ycomm";

function buildTrainerRoster(members: TrainerTeamMember[]): PokemonInstance[] {
  return members.map((t) =>
    createPokemonInstance(t.dexId, t.level, {
      shinyCharm: false,
      customMoveIds: t.moves,
      heldItem: t.heldItem,
    })
  );
}

const HM_TO_ITEM_ID: Record<HMType, string> = {
  Cut: "hm-cut",
  Fly: "hm-fly",
  Surf: "hm-surf",
  Strength: "hm-strength",
  Flash: "hm-flash",
  "Rock Smash": "hm-rock-smash",
  Waterfall: "hm-waterfall",
  Dive: "hm-dive",
};

export default function HomePage() {
  const [started, setStarted] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [region, setRegion] = useState<RegionInfo>(REGIONS.kanto);
  const [zoneId, setZoneId] = useState<string>("starter_town");
  const [spawnPos, setSpawnPos] = useState<{ x: number; y: number }>({ x: 560, y: 420 });
  const [returnPortal, setReturnPortal] = useState<{ zoneId: string; x: number; y: number } | null>(null);

  const [isChampion, setIsChampion] = useState(false);
  const [starterDexId, setStarterDexId] = useState<number>(4);
  const [party, setParty] = useState<PokemonInstance[]>([]);
  const [pcBox, setPcBox] = useState<PokemonInstance[]>([]);
  const [muted, setMuted] = useState(false);

  const [trainer, setTrainer] = useState<TrainerCustomization>(DEFAULT_TRAINER);

  const [qol, setQol] = useState<QoLSettings>({
    expShare: true,
    portablePC: true,
    ivEvViewer: true,
    shinyCharm: true,
    randomizer: false,
    nuzlocke: false,
    battleGimmick: "tera",
    followingEnabled: true,
  });

  const [modal, setModal] = useState<ActiveModal>("none");
  const [bag, setBag] = useState<BagInventory>(DEFAULT_BAG);
  const [money, setMoney] = useState<number>(3000);
  const [badges, setBadges] = useState<string[]>([]);
  const [defeatedTrainers, setDefeatedTrainers] = useState<string[]>([]);
  const [collectedTreasures, setCollectedTreasures] = useState<string[]>([]);

  // Complete Kanto progression & traversal state
  const [storyFlags, setStoryFlags] = useState<KantoStoryFlag[]>([]);
  const [discoveredZones, setDiscoveredZones] = useState<string[]>(["starter_town"]);
  const [defeatedStatics, setDefeatedStatics] = useState<string[]>([]);
  const [clearedObstacles, setClearedObstacles] = useState<string[]>([]);
  const [unlockedHms, setUnlockedHms] = useState<HMType[]>([]);
  const [isFlying, setIsFlying] = useState(false);
  const [flyTransition, setFlyTransition] = useState<{ targetName: string; mountDexId: number } | null>(null);
  const [ferryPrompt, setFerryPrompt] = useState<{
    title: string;
    destinations: { zoneId: string; label: string; requiredFlag?: KantoStoryFlag }[];
  } | null>(null);

  const [battle, setBattle] = useState<{
    title: string;
    isWild: boolean;
    isRaidBoss?: boolean;
    enemy: PokemonInstance;
    enemyTeam?: PokemonInstance[];
    prizeMoney?: number;
    trainerId?: string;
    staticId?: string;
    gymBadge?: string;
    gymHm?: HMType;
    tmReward?: string;
    setsFlag?: KantoStoryFlag;
    givesItem?: string;
    isGymMatch?: boolean;
    isChampionMatch?: boolean;
    defeatedText?: string;
  } | null>(null);

  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayer[]>([]);
  const [selfSocketId, setSelfSocketId] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [toast, setToast] = useState<string>("");
  const [dialogue, setDialogue] = useState<string>("");
  const [titleCard, setTitleCard] = useState<{ name: string; subtitle: string } | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const latestPlayerPosRef = useRef<{ x: number; y: number }>({ x: 560, y: 420 });

  const remoteOnlinePlayers = useMemo(
    () =>
      onlinePlayers.filter(
        (p) => p.id !== selfSocketId && (!socketRef.current?.id || p.id !== socketRef.current.id)
      ),
    [onlinePlayers, selfSocketId]
  );

  const zones = useMemo(() => getRegionZones(region), [region]);
  const currentZone = zones[zoneId] ?? zones.starter_town;

  const ownedItemIds = useMemo(
    () => Object.keys(bag).filter((id) => (bag[id] ?? 0) > 0),
    [bag]
  );

  const flyMount = useMemo(() => party.find((m) => canPokemonFly(m)) ?? null, [party]);
  const surfMount = useMemo(() => party.find((m) => canPokemonSurf(m)) ?? null, [party]);
  const canUseKantoFly = unlockedHms.includes("Fly") && Boolean(flyMount);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? "" : curr)), 3500);
  }, []);

  const triggerTitleCard = useCallback((name: string, subtitle: string) => {
    setTitleCard({ name, subtitle });
    setTimeout(() => {
      setTitleCard((curr) => (curr?.name === name ? null : curr));
    }, 2600);
  }, []);

  const markZoneDiscovered = useCallback((id: string) => {
    setDiscoveredZones((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const grantFlag = useCallback((flag: KantoStoryFlag) => {
    setStoryFlags((prev) => (prev.includes(flag) ? prev : [...prev, flag]));
  }, []);

  const grantHm = useCallback((hm: HMType) => {
    setUnlockedHms((prev) => (prev.includes(hm) ? prev : [...prev, hm]));
    const itemId = HM_TO_ITEM_ID[hm];
    if (itemId) {
      setBag((prev) => ({ ...prev, [itemId]: Math.max(1, prev[itemId] ?? 0) }));
    }
  }, []);

  useEffect(() => {
    try {
      if (
        typeof window !== "undefined" &&
        (localStorage.getItem(SAVE_KEY_V2) || localStorage.getItem(LEGACY_SAVE_KEY_V1))
      ) {
        setHasSavedGame(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Automatically land if entering an indoor/cave/underwater zone while soaring
  useEffect(() => {
    if (
      isFlying &&
      (currentZone.type === "interior" ||
        currentZone.type === "cave" ||
        currentZone.type === "underwater")
    ) {
      setIsFlying(false);
    }
  }, [isFlying, currentZone.type]);

  // Socket.IO Multiplayer (persistent connection while started)
  useEffect(() => {
    if (!started) return;
    const socket = io();
    socketRef.current = socket;

    socket.on("connect", () => {
      setSelfSocketId(socket.id ?? "");
      socket.emit("player:join", {
        name: trainer.name,
        region: region.id,
        zoneId,
        x: latestPlayerPosRef.current.x,
        y: latestPlayerPosRef.current.y,
        outfit: trainer.outfit,
        hat: trainer.hat,
      });
    });

    socket.on("players:sync", (list: OnlinePlayer[]) => {
      if (socket.id) setSelfSocketId(socket.id);
      setOnlinePlayers(list);
    });
    socket.on("player:moved", (movedPlayer: OnlinePlayer) => {
      if (movedPlayer.id === socket.id) return;
      setOnlinePlayers((prev) => {
        const exists = prev.some((p) => p.id === movedPlayer.id);
        return exists
          ? prev.map((p) => (p.id === movedPlayer.id ? movedPlayer : p))
          : [...prev, movedPlayer];
      });
    });
    socket.on("pvp:incoming", (data: { fromId: string; fromName: string }) => {
      showToast(`${data.fromName} challenged you to a PvP Battle!`);
    });
    socket.on("chat:message", (msg: ChatMessage) => {
      setChatMessages((prev) => [...prev.slice(-39), msg]);
    });

    return () => {
      socketRef.current = null;
      setSelfSocketId("");
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, showToast]);

  // Sync trainer appearance / region / zone changes without reconnecting Socket.IO
  useEffect(() => {
    if (!started || !socketRef.current?.connected) return;
    socketRef.current.emit("player:join", {
      name: trainer.name,
      region: region.id,
      zoneId,
      x: latestPlayerPosRef.current.x,
      y: latestPlayerPosRef.current.y,
      outfit: trainer.outfit,
      hat: trainer.hat,
    });
  }, [started, region.id, zoneId, trainer.name, trainer.outfit, trainer.hat]);

  // Global Keyboard Shortcuts (X / Esc for Pause Menu, Y for Y-Comm, M for Map)
  useEffect(() => {
    if (!started) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (ferryPrompt && e.key === "Escape") {
        setFerryPrompt(null);
        return;
      }

      if (
        dialogue &&
        (e.key === "Escape" || e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E")
      ) {
        e.preventDefault();
        if (e.repeat) return;
        e.stopPropagation();
        setDialogue("");
        return;
      }

      if (battle) return;

      if (e.key === "Escape" || e.key === "x" || e.key === "X") {
        e.preventDefault();
        setModal((prev) => (prev === "none" ? "pause" : "none"));
      } else if (e.key === "y" || e.key === "Y") {
        e.preventDefault();
        setModal((prev) => (prev === "ycomm" ? "none" : "ycomm"));
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setModal((prev) => (prev === "map" ? "none" : "map"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [started, battle, dialogue, ferryPrompt]);

  const handleStart = (
    chosenRegion: RegionInfo,
    chosenStarterDexId: number,
    chosenTrainer: TrainerCustomization,
    options: { randomizer: boolean; nuzlocke: boolean }
  ) => {
    setRegion(chosenRegion);
    setStarterDexId(chosenStarterDexId);
    setTrainer(chosenTrainer);
    setQol((prev) => ({ ...prev, randomizer: options.randomizer, nuzlocke: options.nuzlocke }));
    const starter = createPokemonInstance(chosenStarterDexId, 5, { shinyCharm: qol.shinyCharm });
    const haunterGift = createPokemonInstance(93, 15, { shinyCharm: qol.shinyCharm });
    setParty([starter, haunterGift]);
    const nextZones = getRegionZones(chosenRegion);
    setZoneId("starter_town");
    setDiscoveredZones(["starter_town"]);
    setStoryFlags([]);
    setDefeatedStatics([]);
    setClearedObstacles([]);
    setUnlockedHms([]);
    setIsFlying(false);
    setSpawnPos(nextZones.starter_town.defaultSpawn);
    latestPlayerPosRef.current = nextZones.starter_town.defaultSpawn;
    setReturnPortal(null);
    setStarted(true);
    chiptune.playHeal();
    triggerTitleCard(nextZones.starter_town.name, nextZones.starter_town.subtitle);
  };

  const handleSave = () => {
    try {
      const payload = {
        version: 2 as const,
        regionId: region.id,
        zoneId,
        spawnPos: latestPlayerPosRef.current,
        returnPortal,
        isChampion,
        starterDexId,
        party,
        pcBox,
        bag,
        money,
        badges,
        defeatedTrainers,
        collectedTreasures,
        storyFlags,
        discoveredZones,
        defeatedStatics,
        clearedObstacles,
        unlockedHms,
        trainer,
        qol,
      };
      localStorage.setItem(SAVE_KEY_V2, JSON.stringify(payload));
      setHasSavedGame(true);
      chiptune.playHeal();
      showToast("Adventure saved!");
      setModal("none");
    } catch {
      showToast("Could not save to browser storage.");
    }
  };

  const handleLoadSave = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY_V2) || localStorage.getItem(LEGACY_SAVE_KEY_V1);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const data = migrateSaveData(parsed);
      const loadedRegion = REGIONS[data.regionId] ?? REGIONS.kanto;
      const loadedZones = getRegionZones(loadedRegion);
      const loadedZoneId = loadedZones[data.zoneId] ? data.zoneId : "starter_town";
      const loadedSpawn = data.spawnPos ?? loadedZones[loadedZoneId].defaultSpawn;
      setRegion(loadedRegion);
      setZoneId(loadedZoneId);
      setSpawnPos(loadedSpawn);
      latestPlayerPosRef.current = loadedSpawn;
      setReturnPortal(data.returnPortal);
      setIsChampion(data.isChampion);
      setStarterDexId(data.starterDexId);
      setParty(data.party);
      setPcBox(data.pcBox);
      setBag(data.bag);
      setMoney(data.money);
      setBadges(data.badges);
      setDefeatedTrainers(data.defeatedTrainers);
      setCollectedTreasures(data.collectedTreasures);
      setStoryFlags(data.storyFlags);
      setDiscoveredZones(data.discoveredZones);
      setDefeatedStatics(data.defeatedStatics);
      setClearedObstacles(data.clearedObstacles);
      setUnlockedHms(data.unlockedHms);
      if (data.trainer) setTrainer(data.trainer);
      if (data.qol) setQol(data.qol);
      setStarted(true);
      triggerTitleCard(loadedZones[loadedZoneId].name, loadedZones[loadedZoneId].subtitle);
      showToast("Welcome back, Trainer!");
    } catch {
      showToast("Saved data was corrupted.");
    }
  };

  const handleZoneTransition = useCallback(
    (targetZoneId: string, targetX: number, targetY: number) => {
      if (currentZone.type === "interior" && returnPortal && targetZoneId === returnPortal.zoneId) {
        const dest = zones[returnPortal.zoneId] ?? zones.starter_town;
        const pos = { x: returnPortal.x, y: returnPortal.y };
        setZoneId(dest.id);
        setSpawnPos(pos);
        latestPlayerPosRef.current = pos;
        setReturnPortal(null);
        markZoneDiscovered(dest.id);
        triggerTitleCard(dest.name, dest.subtitle);
        return;
      }
      const next = zones[targetZoneId];
      if (!next) return;
      if (currentZone.type === "interior" && next.type !== "interior") {
        setReturnPortal(null);
      }
      const pos = { x: targetX, y: targetY };
      setZoneId(next.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      markZoneDiscovered(next.id);
      triggerTitleCard(next.name, next.subtitle);
    },
    [currentZone.type, returnPortal, zones, triggerTitleCard, markZoneDiscovered]
  );

  const handleEnterBuilding = useCallback(
    (building: WorldBuilding) => {
      const access = checkBuildingAccess(building, badges.length, storyFlags);
      if (!access.allowed) {
        chiptune.playBlip();
        setDialogue(access.reason);
        return;
      }
      const next = zones[building.targetZoneId];
      if (!next) return;
      setReturnPortal({
        zoneId: currentZone.id,
        x: building.doorRect.x + building.doorRect.w / 2,
        y: building.doorRect.y + building.doorRect.h + 26,
      });
      const pos = { x: building.targetX, y: building.targetY };
      setZoneId(next.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      markZoneDiscovered(next.id);
      triggerTitleCard(next.name, next.subtitle);
    },
    [badges.length, storyFlags, currentZone.id, zones, triggerTitleCard, markZoneDiscovered]
  );

  const handleHeal = useCallback(() => {
    chiptune.playHeal();
    setParty((prev) => prev.map((p) => ({ ...p, currentHp: p.maxHp, fainted: false, status: "none" })));
    showToast("Nurse Joy restored your party to full HP!");
  }, [showToast]);

  const handleWildEncounter = useCallback(() => {
    if (battle) return;
    const rolled = rollWildEncounter(currentZone, region, currentZone.type === "sea");
    const dexId = qol.randomizer ? Math.floor(Math.random() * 1025) + 1 : rolled.dexId;
    const enemy = createPokemonInstance(dexId, rolled.level, {
      shinyCharm: qol.shinyCharm,
    });
    setBattle({ title: `${currentZone.name} Wild Encounter`, isWild: true, enemy });
  }, [battle, currentZone, region, qol.randomizer, qol.shinyCharm]);

  const handleFish = useCallback(() => {
    if (battle) return;
    let rodMethod: EncounterMethod | null = null;
    let rodName = "";
    if ((bag["super-rod"] ?? 0) > 0) {
      rodMethod = "super_rod";
      rodName = "Super Rod";
    } else if ((bag["good-rod"] ?? 0) > 0) {
      rodMethod = "good_rod";
      rodName = "Good Rod";
    } else if ((bag["old-rod"] ?? 0) > 0) {
      rodMethod = "old_rod";
      rodName = "Old Rod";
    }
    if (!rodMethod) {
      showToast("You need an Old Rod (Vermilion), Good Rod (Fuchsia), or Super Rod (Route 12) to fish!");
      return;
    }
    const rolled = rollEncounterByMethod(currentZone, region, rodMethod);
    if (!rolled) {
      showToast("Not even a nibble here...");
      return;
    }
    const dexId = qol.randomizer ? Math.floor(Math.random() * 1025) + 1 : rolled.dexId;
    const enemy = createPokemonInstance(dexId, rolled.level, { shinyCharm: qol.shinyCharm });
    chiptune.playBlip();
    setBattle({
      title: `${currentZone.name} — Hooked with ${rodName}!`,
      isWild: true,
      enemy,
    });
  }, [battle, bag, currentZone, region, qol.randomizer, qol.shinyCharm, showToast]);

  const handleToggleFly = useCallback(() => {
    if (
      currentZone.type === "interior" ||
      currentZone.type === "cave" ||
      currentZone.type === "underwater"
    ) {
      showToast("You can only soar in open outdoor areas!");
      return;
    }
    if (isFlying) {
      setIsFlying(false);
      showToast("Landed safely back on the ground.");
      return;
    }
    if (!unlockedHms.includes("Fly") && region.id === "kanto") {
      showToast("Find HM02 Fly on Route 16 (and defeat Lt. Surge) to soar across Kanto!");
      return;
    }
    if (!flyMount) {
      showToast("Add a Flying-capable Pokémon (e.g., Charizard, Pidgeot, Dragonite) to your party to soar!");
      return;
    }
    chiptune.playHeal();
    setIsFlying(true);
    showToast(`✈ Mounted ${flyMount.nickname}! Soaring above ${currentZone.name}! (Press [G] to land)`);
  }, [currentZone, isFlying, unlockedHms, region.id, flyMount, showToast]);

  const handleFlyToKantoZone = useCallback(
    (targetZoneId: string, locationName: string) => {
      const dest = zones[targetZoneId];
      if (!dest) return;
      const mountDex = flyMount?.dexId ?? 6;
      chiptune.playHeal();
      setFlyTransition({ targetName: locationName, mountDexId: mountDex });
      setTimeout(() => {
        setZoneId(dest.id);
        setSpawnPos(dest.defaultSpawn);
        latestPlayerPosRef.current = dest.defaultSpawn;
        setReturnPortal(null);
        markZoneDiscovered(dest.id);
        setFlyTransition(null);
        triggerTitleCard(dest.name, dest.subtitle);
        showToast(`✈ Soared to ${locationName} on ${flyMount?.nickname ?? "your Flying Mount"}!`);
      }, 700);
    },
    [zones, flyMount, markZoneDiscovered, triggerTitleCard, showToast]
  );

  const handleRoamingEncounter = useCallback(
    (rawDexId: number, level: number, shiny: boolean) => {
      if (battle) return;
      const dexId = qol.randomizer ? Math.floor(Math.random() * 1025) + 1 : rawDexId;
      const enemy = createPokemonInstance(dexId, level, {
        shinyCharm: qol.shinyCharm,
        forceShiny: shiny,
      });
      setBattle({
        title: `${currentZone.name} — Wild ${enemy.speciesName}${enemy.shiny ? " ★" : ""}`,
        isWild: true,
        enemy,
      });
    },
    [battle, currentZone.name, qol.randomizer, qol.shinyCharm]
  );

  const handleDynamaxDenInteract = useCallback(
    (den: DynamaxDen) => {
      if (battle) return;
      const boss = createPokemonInstance(den.bossDexId, den.bossLevel, {
        shinyCharm: qol.shinyCharm,
      });
      setBattle({
        title: `★${den.stars} Max Raid — ${den.bossName}`,
        isWild: true,
        isRaidBoss: true,
        enemy: boss,
        prizeMoney: den.stars * 500,
      });
    },
    [battle, qol.shinyCharm]
  );

  const handleDiveSpotInteract = useCallback(
    (spot: DiveSpot) => {
      if (region.id === "kanto" && !spot.isSurface && !unlockedHms.includes("Surf") && badges.length < 5) {
        showToast("Requires HM03 Surf & Soul Badge (or HM08 Dive) to dive into Kanto's abyssal trenches!");
        return;
      }
      const dest = zones[spot.targetZoneId];
      if (!dest) return;
      chiptune.playHeal();
      const pos = { x: spot.targetX, y: spot.targetY };
      setZoneId(dest.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      setReturnPortal(null);
      markZoneDiscovered(dest.id);
      triggerTitleCard(dest.name, dest.subtitle);
      showToast(spot.isSurface ? "Surfacing back up to the open sea!" : "Diving deep beneath the waves!");
    },
    [region.id, unlockedHms, badges.length, zones, triggerTitleCard, showToast, markZoneDiscovered]
  );

  const handleObstacleInteract = useCallback(
    (obstacle: WorldObstacle) => {
      if (clearedObstacles.includes(obstacle.id)) return;
      if (obstacle.requiredItem && (bag[obstacle.requiredItem] ?? 0) <= 0) {
        const itemLabel = ITEM_BY_ID[obstacle.requiredItem]?.name ?? obstacle.requiredItem;
        showToast(`Requires ${itemLabel} to clear ${obstacle.label}!`);
        return;
      }
      if (obstacle.requiredHm && !unlockedHms.includes(obstacle.requiredHm)) {
        showToast(`Requires HM ${obstacle.requiredHm} to clear ${obstacle.label}!`);
        return;
      }
      chiptune.playHit(false);
      setClearedObstacles((prev) => [...prev, obstacle.id]);
      showToast(
        obstacle.requiredHm
          ? `Used HM ${obstacle.requiredHm} to clear ${obstacle.label}!`
          : `Cleared ${obstacle.label}!`
      );
    },
    [clearedObstacles, bag, unlockedHms, showToast]
  );

  const handleStaticEncounter = useCallback(
    (enc: StaticEncounter) => {
      if (battle || defeatedStatics.includes(enc.id)) return;
      if (enc.requiredFlag && !storyFlags.includes(enc.requiredFlag)) {
        setDialogue(enc.dialogue || `${enc.name} doesn't react yet...`);
        return;
      }
      if (enc.requiredItem && (bag[enc.requiredItem] ?? 0) <= 0) {
        const itemLabel = ITEM_BY_ID[enc.requiredItem]?.name ?? enc.requiredItem;
        setDialogue(`${enc.dialogue} (Requires ${itemLabel})`);
        return;
      }
      const enemy = createPokemonInstance(enc.dexId, enc.level, {
        shinyCharm: qol.shinyCharm,
        customMoveIds: enc.moves,
      });
      chiptune.playBlip();
      setBattle({
        title: `★ Special Encounter — ${enc.name}`,
        isWild: true,
        enemy,
        staticId: enc.id,
        setsFlag: enc.setsFlag,
      });
    },
    [battle, defeatedStatics, storyFlags, bag, qol.shinyCharm]
  );

  const handleTreasureCollect = useCallback(
    (treasure: WorldTreasure) => {
      if (collectedTreasures.includes(treasure.id)) return;
      chiptune.playHeal();
      setCollectedTreasures((prev) => [...prev, treasure.id]);
      if (treasure.rewardMoney) {
        setMoney((m) => m + treasure.rewardMoney!);
      }
      if (treasure.itemId) {
        setBag((prev) => ({ ...prev, [treasure.itemId!]: (prev[treasure.itemId!] ?? 0) + 1 }));
        const hmMatch = (Object.entries(HM_TO_ITEM_ID) as [HMType, string][]).find(
          ([, itemId]) => itemId === treasure.itemId
        );
        if (hmMatch) {
          grantHm(hmMatch[0]);
        }
      }
      showToast(`Found ${treasure.label}!`);
    },
    [collectedTreasures, showToast, grantHm]
  );

  const handleGymBattle = useCallback(
    (gymIndexOverride?: number) => {
      if (region.id === "kanto") {
        const kantoSpec =
          gymIndexOverride !== undefined && KANTO_GYM_LEADERS[gymIndexOverride]
            ? KANTO_GYM_LEADERS[gymIndexOverride]
            : KANTO_GYM_LEADERS.find((g) => !badges.includes(g.badge)) ||
              KANTO_GYM_LEADERS[KANTO_GYM_LEADERS.length - 1];
        const team = buildTrainerRoster(kantoSpec.team);
        setBattle({
          title: `${kantoSpec.city} Gym — ${kantoSpec.name}`,
          isWild: false,
          enemy: team[0],
          enemyTeam: team,
          prizeMoney: kantoSpec.prizeMoney,
          gymBadge: kantoSpec.badge,
          gymHm: kantoSpec.hmUnlock,
          tmReward: kantoSpec.tmReward,
          setsFlag: kantoSpec.setsFlag,
          isGymMatch: true,
          defeatedText: kantoSpec.defeatedText,
        });
        return;
      }

      const gyms = getRegionGyms(region.id);
      const nextGym = gyms.find((g) => !badges.includes(g.badge)) || gyms[gyms.length - 1];
      const team = [
        createPokemonInstance(region.wildPool[0] || nextGym.aceDexId, Math.max(5, nextGym.level - 2), { shinyCharm: false }),
        createPokemonInstance(nextGym.aceDexId, nextGym.level, { shinyCharm: false }),
      ];
      setBattle({
        title: `${nextGym.name} — Leader ${nextGym.leader}`,
        isWild: false,
        enemy: team[0],
        enemyTeam: team,
        prizeMoney: nextGym.level * 100,
        gymBadge: nextGym.badge,
        gymHm: nextGym.hmUnlock,
        isGymMatch: true,
      });
    },
    [region, badges]
  );

  const handleChampionBattle = useCallback(() => {
    if (region.id === "kanto") {
      const isRematch = storyFlags.includes("national_dex_unlocked");
      const teamSpecs = getChampionBlueTeam(starterDexId, isRematch);
      const team = buildTrainerRoster(teamSpecs);
      setBattle({
        title: isRematch
          ? "Indigo Plateau Rematch — Champion Blue"
          : "Indigo Plateau — Champion Blue",
        isWild: false,
        enemy: team[0],
        enemyTeam: team,
        prizeMoney: isRematch ? 9500 : 6300,
        setsFlag: "hall_of_fame",
        isChampionMatch: true,
      });
      return;
    }

    const e4 = getRegionEliteFour(region.id);
    const team = [
      ...e4.map((m) => createPokemonInstance(m.aceDexId, m.level, { shinyCharm: false })),
      createPokemonInstance(region.championAceDexId, 66, { shinyCharm: false }),
    ];
    setBattle({
      title: `${region.name} League — Elite Four & Champion ${region.championName}`,
      isWild: false,
      enemy: team[0],
      enemyTeam: team,
      prizeMoney: 5000,
      isChampionMatch: true,
    });
  }, [region, storyFlags, starterDexId]);

  const handleNpcInteract = useCallback(
    (npc: WorldNpc) => {
      switch (npc.action.type) {
        case "heal":
          handleHeal();
          break;
        case "pc":
          setModal("party");
          break;
        case "link_cable":
          setModal("ycomm");
          break;
        case "mart":
          setModal("mart");
          break;
        case "gym":
          handleGymBattle(npc.action.gymIndex);
          break;
        case "boutique":
          setModal("trainer");
          break;
        case "daycare":
          setModal("daycare");
          break;
        case "champion":
          handleChampionBattle();
          break;
        case "elite_four": {
          const isRematch = storyFlags.includes("national_dex_unlocked");
          const rosterSpecs =
            isRematch && npc.action.rematchTeam ? npc.action.rematchTeam : npc.action.team;
          const team = buildTrainerRoster(rosterSpecs);
          setBattle({
            title: `Elite Four ${npc.action.name}${isRematch ? " (Rematch)" : ""}`,
            isWild: false,
            enemy: team[0],
            enemyTeam: team,
            prizeMoney: npc.action.prizeMoney,
            trainerId: `${npc.id}${isRematch ? "_rematch" : ""}`,
            defeatedText: npc.action.defeatedText,
          });
          break;
        }
        case "trainer": {
          if (npc.action.requiredFlag && !storyFlags.includes(npc.action.requiredFlag)) {
            setDialogue(`${npc.name} isn't ready to battle yet.`);
            break;
          }
          if (defeatedTrainers.includes(npc.id)) {
            setDialogue(npc.action.defeatedText);
            break;
          }
          const team = buildTrainerRoster(npc.action.team);
          setBattle({
            title: `${npc.name} (${npc.role})`,
            isWild: false,
            enemy: team[0],
            enemyTeam: team,
            prizeMoney: npc.action.prizeMoney,
            trainerId: npc.id,
            setsFlag: npc.action.setsFlag,
            givesItem: npc.action.givesItem,
            defeatedText: npc.action.defeatedText,
          });
          break;
        }
        case "story_event": {
          const ev = npc.action;
          // Ferry selector
          if (ev.ferryDestinations && ev.ferryDestinations.length > 0) {
            if (ev.requiredFlag && !storyFlags.includes(ev.requiredFlag)) {
              setDialogue(ev.text);
              break;
            }
            if (ev.requiredItem && (bag[ev.requiredItem] ?? 0) <= 0) {
              setDialogue(ev.text);
              break;
            }
            setFerryPrompt({
              title: ev.title || `${npc.name} — Seagallop Ferry`,
              destinations: ev.ferryDestinations,
            });
            break;
          }

          // Check story requirements
          if (ev.requiredFlag && !storyFlags.includes(ev.requiredFlag)) {
            setDialogue(ev.text);
            break;
          }
          if (ev.requiredBadges && badges.length < ev.requiredBadges) {
            setDialogue(`${ev.text} (Requires ${ev.requiredBadges} Gym Badges)`);
            break;
          }
          if (ev.requiredItem && (bag[ev.requiredItem] ?? 0) <= 0) {
            setDialogue(ev.text);
            break;
          }

          // Already completed one-time flag?
          const alreadyDone = Boolean(ev.setsFlag && storyFlags.includes(ev.setsFlag));
          if (alreadyDone && !ev.healsParty && !ev.fossilRevive && !ev.tutorMoveId && !ev.tradeOffer) {
            setDialogue(ev.afterText || ev.text);
            break;
          }

          // Healing NPC
          if (ev.healsParty) {
            chiptune.playHeal();
            setParty((prev) =>
              prev.map((p) => ({ ...p, currentHp: p.maxHp, fainted: false, status: "none" }))
            );
          }

          // Fossil Revival (Cinnabar Lab)
          if (ev.fossilRevive) {
            const fossilMap: [string, number, string][] = [
              ["helix-fossil", 138, "Omanyte"],
              ["dome-fossil", 140, "Kabuto"],
              ["old-amber", 142, "Aerodactyl"],
            ];
            const found = fossilMap.find(([itemId]) => (bag[itemId] ?? 0) > 0);
            if (!found) {
              setDialogue(ev.text);
              break;
            }
            const [itemId, dexId, speciesName] = found;
            setBag((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] ?? 1) - 1) }));
            const revived = createPokemonInstance(dexId, 20, { shinyCharm: qol.shinyCharm });
            if (party.length < 6) setParty((prev) => [...prev, revived]);
            else setPcBox((prev) => [...prev, revived]);
            chiptune.playHeal();
            setDialogue(`Success! Your fossil was revived into a Lv.20 ${speciesName}!`);
            showToast(`Revived ${speciesName} (Lv.20)!`);
            break;
          }

          // In-Game Trade Offer
          if (ev.tradeOffer) {
            const { wantDexId, giveDexId, giveNickname, level } = ev.tradeOffer;
            const matchIdx = party.findIndex((p) => p.dexId === wantDexId);
            if (matchIdx === -1) {
              setDialogue(ev.text);
              break;
            }
            if (alreadyDone) {
              setDialogue(ev.afterText || "Take great care of the Pokémon we traded!");
              break;
            }
            const tradedMon = createPokemonInstance(giveDexId, level, {
              nickname: giveNickname,
              shinyCharm: false,
            });
            setParty((prev) => prev.map((m, i) => (i === matchIdx ? tradedMon : m)));
            if (ev.setsFlag) grantFlag(ev.setsFlag);
            chiptune.playHeal();
            setDialogue(ev.afterText || `Trade complete! You received ${giveNickname}!`);
            showToast(`Traded for ${giveNickname} (${tradedMon.speciesName})!`);
            break;
          }

          // Move Tutor
          if (ev.tutorMoveId && MOVES_DB[ev.tutorMoveId] && party[0]) {
            const moveObj = MOVES_DB[ev.tutorMoveId];
            if (!party[0].moves.some((m) => m.id === moveObj.id)) {
              setParty((prev) =>
                prev.map((m, idx) =>
                  idx === 0
                    ? {
                        ...m,
                        moves: m.moves.length < 4 ? [...m.moves, moveObj] : [...m.moves.slice(1), moveObj],
                      }
                    : m
                )
              );
              chiptune.playHeal();
              showToast(`${party[0].nickname} learned ${moveObj.name} from ${npc.name}!`);
            }
          }

          // Grant Story Flag, Item, HM, or Gift Pokémon
          if (ev.setsFlag) grantFlag(ev.setsFlag);
          if (ev.givesItem && !alreadyDone) {
            setBag((prev) => ({ ...prev, [ev.givesItem!]: (prev[ev.givesItem!] ?? 0) + 1 }));
            const itemName = ITEM_BY_ID[ev.givesItem]?.name ?? ev.givesItem;
            showToast(`Received ${itemName}!`);
          }
          if (ev.givesHm) {
            grantHm(ev.givesHm);
            showToast(`Obtained HM ${ev.givesHm}!`);
          }
          if (ev.givesPokemon && !alreadyDone) {
            const gift = createPokemonInstance(ev.givesPokemon.dexId, ev.givesPokemon.level, {
              nickname: ev.givesPokemon.nickname,
              customMoveIds: ev.givesPokemon.moves,
              shinyCharm: qol.shinyCharm,
            });
            if (party.length < 6) setParty((prev) => [...prev, gift]);
            else setPcBox((prev) => [...prev, gift]);
            chiptune.playHeal();
            showToast(`Received ${gift.speciesName} (Lv.${gift.level})!`);
          }

          setDialogue(ev.afterText || ev.text);
          break;
        }
        case "dialogue":
          setDialogue(npc.action.text);
          break;
      }
    },
    [
      handleHeal,
      handleGymBattle,
      handleChampionBattle,
      storyFlags,
      defeatedTrainers,
      bag,
      badges.length,
      party,
      qol.shinyCharm,
      grantFlag,
      grantHm,
      showToast,
    ]
  );

  const handleBattleWin = (prizeMoney?: number) => {
    const wasChamp = battle?.isChampionMatch;
    const wasGym = battle?.isGymMatch;
    const earnedBadge = battle?.gymBadge || region.gymBadge;
    const earnedHm = battle?.gymHm;
    const tmReward = battle?.tmReward;
    const setsFlag = battle?.setsFlag;
    const givesItem = battle?.givesItem;
    const defeatedId = battle?.trainerId;
    const staticId = battle?.staticId;
    const defeatedText = battle?.defeatedText;
    setBattle(null);

    if (defeatedId) {
      setDefeatedTrainers((prev) => (prev.includes(defeatedId) ? prev : [...prev, defeatedId]));
    }
    if (staticId) {
      setDefeatedStatics((prev) => (prev.includes(staticId) ? prev : [...prev, staticId]));
    }
    if (setsFlag) grantFlag(setsFlag);
    if (tmReward) {
      setBag((prev) => ({ ...prev, [tmReward]: (prev[tmReward] ?? 0) + 1 }));
    }
    if (givesItem) {
      setBag((prev) => ({ ...prev, [givesItem]: (prev[givesItem] ?? 0) + 1 }));
    }

    setParty((prev) =>
      prev.map((p, i) => {
        if (!qol.expShare && i > 0) return p;
        const newLevel = Math.min(100, p.level + 1);
        return { ...p, level: newLevel, maxHp: p.maxHp + 3, currentHp: Math.min(p.maxHp + 3, p.currentHp + 3) };
      })
    );

    if (wasChamp) {
      setIsChampion(true);
      grantFlag("hall_of_fame");
      setMoney((m) => m + (prizeMoney || 5000));
      showToast(`🏆 You defeated Champion ${region.championName}! All 9 Regions & Post-Game are UNLOCKED!`);
    } else if (wasGym) {
      const reward = prizeMoney || 1500;
      setMoney((m) => m + reward);
      setBadges((prev) => (prev.includes(earnedBadge) ? prev : [...prev, earnedBadge]));
      showToast(
        `🏅 Earned the ${earnedBadge}${earnedHm ? ` (Unlocks HM ${earnedHm})` : ""}${
          tmReward ? ` + ${ITEM_BY_ID[tmReward]?.name ?? tmReward}` : ""
        } and ₽${reward}!`
      );
      if (defeatedText) setDialogue(defeatedText);
    } else {
      const reward = prizeMoney || 150;
      setMoney((m) => m + reward);
      showToast(`Victory! Your party gained EXP & ₽${reward}!`);
      if (defeatedText) setDialogue(defeatedText);
    }
  };

  const handlePauseSelect = (action: PauseAction) => {
    if (action === "wardrobe") setModal("trainer");
    else setModal(action);
  };

  if (!started) {
    return (
      <RegionSelector
        initialTrainer={trainer}
        hasSavedGame={hasSavedGame}
        onLoadSave={handleLoadSave}
        onStart={handleStart}
      />
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* Full-Screen HD-2D World Viewport (95%+ of screen) */}
      <div className="absolute inset-0">
        <PhaserOverworld
          region={region}
          zone={currentZone}
          spawnPos={spawnPos}
          trainer={trainer}
          isChampion={isChampion}
          leadPokemon={party[0] ?? null}
          followingEnabled={qol.followingEnabled !== false}
          paused={modal !== "none" || Boolean(battle) || Boolean(dialogue) || Boolean(ferryPrompt)}
          badgesCount={badges.length}
          shinyCharm={qol.shinyCharm}
          defeatedTrainers={defeatedTrainers}
          collectedTreasures={collectedTreasures}
          unlockedHms={unlockedHms}
          storyFlags={storyFlags}
          ownedItemIds={ownedItemIds}
          defeatedStatics={defeatedStatics}
          clearedObstacles={clearedObstacles}
          isFlying={isFlying}
          flyMountDexId={flyMount?.dexId ?? null}
          surfMountDexId={surfMount?.dexId ?? null}
          flyTransition={flyTransition}
          onlinePlayers={remoteOnlinePlayers}
          onMove={(x, y) => {
            latestPlayerPosRef.current = { x, y };
            socketRef.current?.emit("player:move", { x, y, region: region.id, zoneId: currentZone.id });
          }}
          onWildEncounter={handleWildEncounter}
          onRoamingEncounter={handleRoamingEncounter}
          onDynamaxDenInteract={handleDynamaxDenInteract}
          onDiveSpotInteract={handleDiveSpotInteract}
          onTreasureCollect={handleTreasureCollect}
          onObstacleInteract={handleObstacleInteract}
          onStaticEncounter={handleStaticEncounter}
          onToggleFly={handleToggleFly}
          onFish={handleFish}
          onZoneTransition={handleZoneTransition}
          onBlockedExit={showToast}
          onEnterBuilding={handleEnterBuilding}
          onNpcInteract={handleNpcInteract}
          onFollowerTalk={(msg) => setDialogue(msg)}
          onOnlinePlayerClick={(p) => {
            if (p.id !== selfSocketId) setModal("ycomm");
          }}
        />
      </div>

      {/* Minimal Top-Left Corner HUD: Location Banner */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1.5">
        <div className="pointer-events-auto pixel-frame rounded-xl px-3.5 py-2 flex items-center gap-2.5 bg-slate-950/85 backdrop-blur-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <div className="text-xs md:text-sm font-bold text-amber-300 leading-tight">{currentZone.name}</div>
            <div className="text-[10px] text-slate-300">
              {region.name} Region {isFlying ? "• ✈ Soaring" : ""} {isChampion && "• ★ Champion"}
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Top-Right Corner HUD: ₽ / Badges / Y-Comm / Menu */}
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-2">
        <div className="pointer-events-auto pixel-frame rounded-xl px-3 py-1.5 flex items-center gap-3 text-xs bg-slate-950/85 backdrop-blur-sm">
          <span className="font-bold text-amber-300">₽{money.toLocaleString("en-US")}</span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-emerald-300 font-bold">
            <Award className="w-3.5 h-3.5" /> {badges.length}
          </span>
        </div>

        <button
          onClick={() => setModal("ycomm")}
          className="pointer-events-auto pixel-btn bg-cyan-600/90 hover:bg-cyan-500 text-white px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          title="Pokégear / Y-Comm (Y)"
        >
          <Radio className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Y-Comm ({onlinePlayers.length})</span>
        </button>

        <button
          onClick={() => setModal(modal === "pause" ? "none" : "pause")}
          className="pointer-events-auto pixel-btn bg-slate-900/95 hover:bg-slate-800 text-amber-300 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          title="Pause Menu (X / Esc)"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
          <span className="hidden md:inline text-[10px] text-slate-400">[X]</span>
        </button>
      </div>

      {/* Classic Location Title Card */}
      {titleCard && (
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 animate-fade-in">
          <div className="pixel-frame rounded-xl px-6 py-3 bg-slate-950/90 text-center min-w-[260px]">
            <div className="text-sm md:text-base font-bold text-amber-300 tracking-widest uppercase flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {titleCard.name}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">{titleCard.subtitle}</div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 z-30">
          <div className="bg-slate-950/95 border border-amber-400/70 text-amber-200 px-4 py-2 rounded-xl text-xs font-bold shadow-xl">
            {toast}
          </div>
        </div>
      )}

      {/* Seagallop Ferry Destination Selector (matches existing dark-slate UI) */}
      {ferryPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-sky-400/30 bg-slate-900/95 text-slate-100 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-4 py-3">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
                <Ship className="w-4 h-4" />
                {ferryPrompt.title}
              </div>
              <button
                onClick={() => setFerryPrompt(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
              {ferryPrompt.destinations.map((dest) => {
                const locked = Boolean(dest.requiredFlag && !storyFlags.includes(dest.requiredFlag));
                return (
                  <button
                    key={dest.zoneId}
                    disabled={locked}
                    onClick={() => {
                      const target = zones[dest.zoneId];
                      if (!target) return;
                      chiptune.playHeal();
                      setZoneId(target.id);
                      setSpawnPos(target.defaultSpawn);
                      latestPlayerPosRef.current = target.defaultSpawn;
                      setReturnPortal(null);
                      markZoneDiscovered(target.id);
                      setFerryPrompt(null);
                      triggerTitleCard(target.name, target.subtitle);
                      showToast(`Sailed aboard the Seagallop Ferry to ${dest.label}!`);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      locked
                        ? "border-slate-800 bg-slate-900/50 text-slate-500 cursor-not-allowed"
                        : "border-sky-500/30 bg-slate-800/70 hover:border-sky-400 hover:bg-sky-500/10 text-white"
                    }`}
                  >
                    <span>{dest.label}</span>
                    <span className="text-[10px] text-sky-300">{locked ? "Locked" : "Board →"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Classic NPC / Follower Dialogue Box */}
      {dialogue && (
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-30 cursor-pointer"
          onClick={() => setDialogue("")}
        >
          <div className="pixel-frame rounded-2xl p-4 bg-slate-950/95 text-slate-100 shadow-2xl">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs md:text-sm leading-relaxed">{dialogue}</div>
            </div>
            <div className="text-right text-[10px] text-amber-300 mt-2 animate-pulse">
              Click or press [Space / Esc] ▼
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Controls Hint */}
      {!dialogue && modal === "none" && !battle && !ferryPrompt && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 bg-slate-950/75 border border-slate-700/70 px-2.5 py-1 rounded-lg text-[10px] text-slate-300">
          Move: WASD / Arrows (Shift: Sprint) • Talk / Dive: Space / V • Fly: G • Fish: R • Follower: F • Map: M • Menu: X
        </div>
      )}

      {/* Pause Menu (X / Esc) */}
      {modal === "pause" && (
        <PauseMenuModal
          partyCount={party.length}
          badgesCount={badges.length}
          money={money}
          qol={qol}
          muted={muted}
          onUpdateQoL={setQol}
          onToggleMute={() => {
            chiptune.muted = !muted;
            setMuted(!muted);
          }}
          onSelect={handlePauseSelect}
          onSave={handleSave}
          onClose={() => setModal("none")}
        />
      )}

      {/* Sub-Modals */}
      {modal === "trainer" && (
        <TrainerCustomizer
          trainer={trainer}
          onChange={setTrainer}
          party={party}
          onUpdateParty={setParty}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "party" && (
        <PartyAndPCModal
          party={party}
          pcBox={pcBox}
          linkingCords={bag["link-cable"] ?? 0}
          ivEvViewer={qol.ivEvViewer}
          onUpdateParty={setParty}
          onUpdatePcBox={setPcBox}
          onUseLinkingCord={() =>
            setBag((prev) => ({ ...prev, "link-cable": Math.max(0, (prev["link-cable"] ?? 0) - 1) }))
          }
          onClose={() => setModal("none")}
        />
      )}

      {modal === "pokedex" && <PokedexModal onClose={() => setModal("none")} />}

      {(modal === "bag" || modal === "mart") && (
        <BagAndMartModal
          initialTab={modal}
          bag={bag}
          money={money}
          party={party}
          onClose={() => setModal("none")}
          onUpdateBag={setBag}
          onUpdateMoney={setMoney}
          onUpdateParty={setParty}
        />
      )}

      {modal === "map" && (
        <TownMapModal
          currentRegionId={region.id}
          currentZoneId={currentZone.id}
          unlockedRegions={isChampion ? REGION_LIST.map((r) => r.id) : [region.id]}
          badges={badges}
          discoveredZones={discoveredZones}
          canFly={canUseKantoFly}
          flyMountName={flyMount?.nickname}
          storyFlags={storyFlags}
          onFlyToZone={handleFlyToKantoZone}
          onFastTravel={(regionId, locationName, targetZoneId) => {
            const targetRegion = REGIONS[regionId];
            const targetZones = getRegionZones(targetRegion);
            const destZone = targetZones[targetZoneId] ?? targetZones.starter_town;
            setRegion(targetRegion);
            setZoneId(destZone.id);
            setSpawnPos(destZone.defaultSpawn);
            latestPlayerPosRef.current = destZone.defaultSpawn;
            setReturnPortal(null);
            markZoneDiscovered(destZone.id);
            triggerTitleCard(destZone.name, destZone.subtitle);
            showToast(`Traveled to ${locationName} in ${targetRegion.name}!`);
          }}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "daycare" && (
        <DaycareAndMiniGamesModal
          party={party}
          money={money}
          onUpdateMoney={setMoney}
          onAddPokemon={(mon) => {
            if (party.length < 6) setParty([...party, mon]);
            else setPcBox([...pcBox, mon]);
          }}
          onUpdateParty={setParty}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "ycomm" && (
        <YCommModal
          onlinePlayers={onlinePlayers}
          selfId={selfSocketId}
          selfName={trainer.name}
          leadPokemon={party[0] ?? null}
          chatMessages={chatMessages}
          onChallengePvP={(id, name) => {
            socketRef.current?.emit("pvp:challenge", id);
            showToast(`Sent PvP challenge to ${name}!`);
          }}
          onOfferTrade={(id, name, mon) => {
            socketRef.current?.emit("trade:offer", {
              targetId: id,
              pokemonName: mon.speciesName,
              dexId: mon.dexId,
            });
            showToast(`Offered ${mon.nickname} to ${name} for trade!`);
          }}
          onSendChat={(text) => {
            socketRef.current?.emit("chat:send", { name: trainer.name, text });
          }}
          onClose={() => setModal("none")}
        />
      )}

      {battle && (
        <BattleModal
          title={battle.title}
          isWild={battle.isWild}
          isRaidBoss={battle.isRaidBoss}
          party={party}
          enemy={battle.enemy}
          enemyTeam={battle.enemyTeam}
          prizeMoney={battle.prizeMoney}
          gimmickMode={qol.battleGimmick}
          pokeballs={
            (bag["poke-ball"] ?? 0) +
            (bag["great-ball"] ?? 0) +
            (bag["ultra-ball"] ?? 0) +
            (bag["master-ball"] ?? 0) +
            (bag["safari-ball"] ?? 0) +
            (bag["net-ball"] ?? 0) +
            (bag["dive-ball"] ?? 0)
          }
          potions={
            (bag.potion ?? 0) +
            (bag["super-potion"] ?? 0) +
            (bag["hyper-potion"] ?? 0) +
            (bag["max-potion"] ?? 0)
          }
          onUpdateParty={setParty}
          onCatchPokemon={(caught) => {
            if (battle.staticId) {
              setDefeatedStatics((prev) =>
                prev.includes(battle.staticId!) ? prev : [...prev, battle.staticId!]
              );
            }
            if (battle.setsFlag) grantFlag(battle.setsFlag);
            if (party.length < 6) setParty([...party, caught]);
            else setPcBox([...pcBox, caught]);
            showToast(`${caught.speciesName} was added to your ${party.length < 6 ? "Party" : "Portable PC"}!`);
          }}
          onUsePokeball={() => {
            setBag((prev) => {
              const order = [
                "poke-ball",
                "great-ball",
                "ultra-ball",
                "safari-ball",
                "net-ball",
                "dive-ball",
                "master-ball",
              ] as const;
              const ballKey = order.find((k) => (prev[k] ?? 0) > 0);
              if (!ballKey) return prev;
              return { ...prev, [ballKey]: (prev[ballKey] ?? 1) - 1 };
            });
          }}
          onUsePotion={() => {
            setBag((prev) => {
              const order = ["potion", "super-potion", "hyper-potion", "max-potion"] as const;
              const key = order.find((k) => (prev[k] ?? 0) > 0);
              if (!key) return prev;
              return { ...prev, [key]: Math.max(0, (prev[key] ?? 1) - 1) };
            });
          }}
          onWin={handleBattleWin}
          onClose={() => setBattle(null)}
        />
      )}
    </main>
  );
}

