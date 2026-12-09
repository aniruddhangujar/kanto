"use client";

import React, { useMemo, useState } from "react";
import { REGION_LIST, getRegionGyms } from "@/data/regions";
import { getRegionZones } from "@/data/worldMaps";
import { KANTO_MAP_EDGES, KANTO_MAP_NODES, KantoMapNode } from "@/data/kanto";
import { KantoStoryFlag, RegionId } from "@/types/pokemon";
import { MapPin, Lock, Compass, X, Plane, Waves, Sparkles, Award } from "lucide-react";

interface TownMapModalProps {
  currentRegionId: RegionId;
  currentZoneId?: string;
  unlockedRegions: RegionId[];
  badges: string[];
  discoveredZones?: string[];
  canFly?: boolean;
  flyMountName?: string;
  storyFlags?: KantoStoryFlag[];
  onFastTravel: (regionId: RegionId, locationName: string, zoneId: string) => void;
  onFlyToZone?: (zoneId: string, locationName: string) => void;
  onClose: () => void;
}

type KantoFilter = "all" | "kanto_main" | "sevii" | "anime_manga" | "underwater";

const CANON_BADGE_STYLE: Record<string, string> = {
  frlg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  anime: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  manga: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40",
  expanded: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
};

const CANON_LABEL: Record<string, string> = {
  frlg: "FRLG Canon",
  anime: "Anime",
  manga: "Manga",
  expanded: "Emerald Dive",
};

export function TownMapModal({
  currentRegionId,
  currentZoneId = "starter_town",
  unlockedRegions,
  badges,
  discoveredZones = ["starter_town"],
  canFly = false,
  flyMountName,
  onFastTravel,
  onFlyToZone,
  onClose,
}: TownMapModalProps) {
  const currentRegion = REGION_LIST.find((r) => r.id === currentRegionId) ?? REGION_LIST[0];
  const zones = useMemo(() => getRegionZones(currentRegion), [currentRegion]);
  const [filter, setFilter] = useState<KantoFilter>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    const match = KANTO_MAP_NODES.find((n) => n.zoneId === currentZoneId);
    return match ? match.zoneId : "starter_town";
  });

  const kantoGyms = useMemo(() => getRegionGyms("kanto"), []);

  const nodeById = useMemo(() => {
    const map: Record<string, KantoMapNode> = {};
    for (const n of KANTO_MAP_NODES) map[n.zoneId] = n;
    return map;
  }, []);

  const visibleNodes = useMemo(() => {
    if (filter === "all") return KANTO_MAP_NODES;
    if (filter === "sevii") {
      return KANTO_MAP_NODES.filter(
        (n) => n.regionGroup === "sevii_1_3" || n.regionGroup === "sevii_4_7"
      );
    }
    return KANTO_MAP_NODES.filter((n) => n.regionGroup === filter);
  }, [filter]);

  const selectedNode = nodeById[selectedNodeId] ?? KANTO_MAP_NODES[0];
  const selectedZone = zones[selectedNode.zoneId];
  const selectedGym =
    selectedNode.gymIndex !== undefined ? kantoGyms[selectedNode.gymIndex] : undefined;
  const isSelectedDiscovered =
    discoveredZones.includes(selectedNode.zoneId) || selectedNode.zoneId === "starter_town";

  // Non-Kanto regions preserve the exact existing 9-location grid
  const legacyLocations = useMemo(() => {
    if (currentRegionId === "kanto") return [];
    const safeName = (id: string, fallback: string) => zones[id]?.name ?? fallback;
    return [
      { zoneId: "starter_town", name: safeName("starter_town", currentRegion.starterTown), type: "Starter Town" },
      { zoneId: "route_1", name: safeName("route_1", "Route 1"), type: "Wild Route (Den)" },
      { zoneId: "forest_village", name: safeName("forest_village", "Forest Village"), type: "Village & Arcade" },
      { zoneId: "cavern", name: safeName("cavern", "Cavern"), type: "Cave (4★ Den)" },
      { zoneId: "gym_city", name: safeName("gym_city", "Gym City"), type: `Gym (${currentRegion.gymLeader})` },
      { zoneId: "sea_route", name: safeName("sea_route", "Sea Route"), type: "Azure Sea (Surf & Dive)" },
      { zoneId: "underwater_reef", name: safeName("underwater_reef", "Underwater Reef"), type: "Underwater Reef" },
      { zoneId: "victory_road", name: safeName("victory_road", "Victory Road"), type: "Victory Road (5★ Den)" },
      { zoneId: "league_plateau", name: safeName("league_plateau", "League Plateau"), type: `Champion (${currentRegion.championName})` },
    ];
  }, [currentRegionId, currentRegion, zones]);

  const handleTravelKanto = (node: KantoMapNode) => {
    if (canFly && node.flyable && onFlyToZone) {
      onFlyToZone(node.zoneId, node.name);
      onClose();
      return;
    }
    onFastTravel("kanto", node.name, node.zoneId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-emerald-400/30 bg-slate-900/95 text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-5 py-3 shrink-0">
          <div className="flex items-center gap-2 text-emerald-300 font-bold">
            <Compass className="h-5 w-5" />
            Town Map &amp; World Fast Travel
          </div>
          <div className="flex items-center gap-3 text-xs">
            {currentRegionId === "kanto" && (
              <span className="hidden sm:inline text-slate-300">
                {canFly
                  ? `✈ Let's Go Fly Ready (${flyMountName || "Flying Mount"})`
                  : "HM02 Fly: Route 16 + Thunder Badge"}
              </span>
            )}
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {currentRegionId === "kanto" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Kanto &amp; Sevii Archipelago (FRLG + Anime/Manga + Dive) • Badges: {badges.length}/8
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["all", "All Kanto"],
                      ["kanto_main", "Mainland"],
                      ["sevii", "Sevii 1–7"],
                      ["anime_manga", "Anime / Manga"],
                      ["underwater", "Dive"],
                    ] as [KantoFilter, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setFilter(key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                        filter === key
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                          : "bg-slate-800/70 border-slate-700 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Geographic Interactive Kanto Map */}
              <div className="relative w-full h-[320px] sm:h-[360px] rounded-xl border border-slate-700 bg-gradient-to-b from-slate-950 via-sky-950/40 to-slate-950 overflow-hidden">
                {/* Subtle geographic coastline contour */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Kanto Mainland Landmass */}
                  <polygon
                    points="6,14 90,14 90,62 66,74 44,78 30,68 18,74 6,58"
                    fill="rgba(16, 185, 129, 0.08)"
                    stroke="rgba(52, 211, 153, 0.25)"
                    strokeWidth="0.5"
                  />
                  {/* Cinnabar & Seafoam Sea Region */}
                  <rect
                    x="6"
                    y="88"
                    width="90"
                    height="11"
                    rx="2"
                    fill="rgba(56, 189, 248, 0.08)"
                    stroke="rgba(56, 189, 248, 0.22)"
                    strokeWidth="0.4"
                  />
                  {/* Route / Sea / Cave / Ferry / Dive Edges */}
                  {KANTO_MAP_EDGES.map((edge, idx) => {
                    const a = nodeById[edge.from];
                    const b = nodeById[edge.to];
                    if (!a || !b) return null;
                    const stroke =
                      edge.kind === "sea"
                        ? "#38bdf8"
                        : edge.kind === "cave"
                        ? "#f59e0b"
                        : edge.kind === "ferry"
                        ? "#818cf8"
                        : edge.kind === "dive"
                        ? "#2dd4bf"
                        : "#34d399";
                    const dash =
                      edge.kind === "ferry"
                        ? "2,1.5"
                        : edge.kind === "dive"
                        ? "1,1"
                        : undefined;
                    return (
                      <line
                        key={idx}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={stroke}
                        strokeOpacity={0.55}
                        strokeWidth={edge.kind === "land" ? "0.7" : "0.55"}
                        strokeDasharray={dash}
                      />
                    );
                  })}
                </svg>

                {/* Clickable Geographic Nodes */}
                {visibleNodes.map((node) => {
                  const isCurrent = node.zoneId === currentZoneId;
                  const isSelected = node.zoneId === selectedNode.zoneId;
                  const isDiscovered = discoveredZones.includes(node.zoneId) || node.zoneId === "starter_town";
                  const gym = node.gymIndex !== undefined ? kantoGyms[node.gymIndex] : undefined;
                  const gymCleared = gym ? badges.includes(gym.badge) : false;

                  const dotColor =
                    node.kind === "league"
                      ? "bg-amber-400 border-amber-200"
                      : node.kind === "city"
                      ? "bg-rose-500 border-rose-200"
                      : node.kind === "town"
                      ? "bg-emerald-400 border-emerald-200"
                      : node.kind === "sevii"
                      ? "bg-indigo-400 border-indigo-200"
                      : node.kind === "underwater"
                      ? "bg-cyan-400 border-cyan-100"
                      : node.kind === "anime_manga"
                      ? "bg-fuchsia-400 border-fuchsia-100"
                      : "bg-amber-500/90 border-amber-200";

                  return (
                    <button
                      key={node.zoneId}
                      onClick={() => setSelectedNodeId(node.zoneId)}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none"
                      title={node.name}
                    >
                      <span
                        className={`relative block rounded-full border-2 transition-transform ${
                          node.kind === "city" || node.kind === "town" || node.kind === "league"
                            ? "w-3.5 h-3.5"
                            : "w-2.5 h-2.5"
                        } ${dotColor} ${
                          isSelected ? "scale-125 ring-2 ring-white" : "group-hover:scale-125"
                        } ${!isDiscovered ? "opacity-65" : ""}`}
                      >
                        {isCurrent && (
                          <span className="absolute -inset-1.5 rounded-full border-2 border-emerald-300 animate-ping" />
                        )}
                      </span>
                      <span
                        className={`mt-0.5 px-1 rounded text-[9px] font-bold whitespace-nowrap leading-tight ${
                          isSelected
                            ? "bg-slate-950/95 text-amber-300 border border-amber-400/50"
                            : "bg-slate-950/75 text-slate-200"
                        }`}
                      >
                        {node.name}
                        {gymCleared ? " ★" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Node Inspector & Fly / Travel Bar */}
              <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-white">{selectedNode.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        CANON_BADGE_STYLE[selectedNode.canonSource] || CANON_BADGE_STYLE.frlg
                      }`}
                    >
                      {CANON_LABEL[selectedNode.canonSource] || "FRLG"}
                    </span>
                    {selectedNode.zoneId === currentZoneId && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        You Are Here
                      </span>
                    )}
                    {isSelectedDiscovered && selectedNode.zoneId !== currentZoneId && (
                      <span className="text-[10px] text-slate-400">Visited</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-300">
                    {selectedZone?.subtitle || "Kanto Region Location"}
                  </div>
                  {selectedGym && (
                    <div className="text-[11px] text-amber-300 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      {selectedGym.name} — Leader {selectedGym.leader} ({selectedGym.badge})
                      {badges.includes(selectedGym.badge) ? " • Defeated ✓" : ""}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {selectedNode.flyable ? (
                    <button
                      onClick={() => handleTravelKanto(selectedNode)}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-3.5 py-2 transition"
                    >
                      <Plane className="w-4 h-4" />
                      {canFly ? `Fly (${flyMountName || "Mount"})` : "Fast Travel"}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleTravelKanto(selectedNode)}
                      className="flex items-center gap-1.5 rounded-xl bg-sky-500/90 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3.5 py-2 transition"
                    >
                      {selectedNode.kind === "underwater" ? (
                        <Waves className="w-4 h-4" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      Explore Landmark
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Current Region: {currentRegion.name} (Gen {currentRegion.generation}) • Badges: {badges.length}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {legacyLocations.map((loc) => (
                  <button
                    key={loc.zoneId}
                    onClick={() => {
                      onFastTravel(currentRegion.id, loc.name, loc.zoneId);
                      onClose();
                    }}
                    className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-slate-800/70 p-3 text-left hover:border-emerald-400 hover:bg-emerald-500/10 transition"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{loc.name}</div>
                      <div className="text-[11px] text-emerald-300">{loc.type}</div>
                    </div>
                    <Plane className="h-4 w-4 text-emerald-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              All 9 Regions (Unlock all 8 other regions upon becoming Champion!)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {REGION_LIST.map((region) => {
                const isUnlocked = unlockedRegions.includes(region.id);
                const isCurrent = region.id === currentRegionId;
                return (
                  <button
                    key={region.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      onFastTravel(region.id, region.starterTown, "starter_town");
                      onClose();
                    }}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      isCurrent
                        ? "border-amber-400 bg-amber-500/15"
                        : isUnlocked
                        ? "border-slate-700 bg-slate-800/60 hover:border-emerald-400"
                        : "border-slate-800 bg-slate-900/60 opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{region.name}</span>
                      {isUnlocked ? (
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Gen {region.generation}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

