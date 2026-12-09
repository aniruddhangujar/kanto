"use client";

import React, { useState } from "react";
import { getPokemonSpriteUrl } from "@/data/pokemonCatalog";
import { Search, X } from "lucide-react";

interface PokedexModalProps {
  onClose: () => void;
}

interface PokeApiEntry {
  id: number;
  name: string;
  types: string[];
  stats: { name: string; value: number }[];
}

export default function PokedexModal({ onClose }: PokedexModalProps) {
  const [query, setQuery] = useState("25");
  const [entry, setEntry] = useState<PokeApiEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookupPokemon = async (idOrName: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${idOrName.toLowerCase().trim()}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setEntry({
        id: data.id,
        name: data.name,
        types: data.types.map((t: { type: { name: string } }) => t.type.name),
        stats: data.stats.map((s: { stat: { name: string }; base_stat: number }) => ({
          name: s.stat.name,
          value: s.base_stat,
        })),
      });
    } catch {
      setError("Could not find Pokémon (1–1025 or name).");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="pixel-frame rounded-xl max-w-2xl w-full p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <h2 className="text-lg font-bold text-amber-300">National Pokédex (Gen 1–9 • 1,025 Pokémon)</h2>
          <button onClick={onClose} className="pixel-btn bg-slate-800 p-1.5 rounded text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Dex # (1–1025) or name (e.g. gengar, miraidon)"
            className="flex-1 bg-slate-900 border border-slate-600 rounded px-3 py-2 text-xs text-white"
          />
          <button
            onClick={() => lookupPokemon(query)}
            disabled={loading}
            className="pixel-btn bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded text-xs flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

        {error && <div className="text-xs text-rose-400">{error}</div>}

        {entry && (
          <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex gap-2">
              <img src={getPokemonSpriteUrl(entry.id, false)} alt={entry.name} className="w-24 h-24 pixelated" />
              <img src={getPokemonSpriteUrl(entry.id, true)} alt={`${entry.name} shiny`} className="w-24 h-24 pixelated" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="text-base font-bold capitalize text-white">
                #{entry.id} {entry.name}
              </div>
              <div className="flex gap-2">
                {entry.types.map((t) => (
                  <span key={t} className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-600">
                    {t}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                {entry.stats.map((s) => (
                  <div key={s.name} className="bg-slate-950 px-2 py-1 rounded flex justify-between">
                    <span className="text-slate-400 uppercase">{s.name.replace("special-", "sp.")}</span>
                    <span className="text-emerald-300 font-bold">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
