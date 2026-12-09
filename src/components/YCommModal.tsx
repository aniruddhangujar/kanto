"use client";

import React, { useState } from "react";
import { PokemonInstance } from "@/types/pokemon";
import { Radio, Swords, ArrowLeftRight, Send, Users, X } from "lucide-react";

export interface OnlinePlayer {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  outfit: string;
  hat: string;
}

export interface ChatMessage {
  id: number;
  name: string;
  text: string;
}

interface YCommModalProps {
  onlinePlayers: OnlinePlayer[];
  selfId?: string;
  selfName: string;
  leadPokemon: PokemonInstance | null;
  chatMessages: ChatMessage[];
  onChallengePvP: (playerId: string, playerName: string) => void;
  onOfferTrade: (playerId: string, playerName: string, mon: PokemonInstance) => void;
  onSendChat: (text: string) => void;
  onClose: () => void;
}

export function YCommModal({
  onlinePlayers,
  selfId,
  selfName,
  leadPokemon,
  chatMessages,
  onChallengePvP,
  onOfferTrade,
  onSendChat,
  onClose,
}: YCommModalProps) {
  const [chatInput, setChatInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChat(trimmed);
    setChatInput("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="pixel-frame rounded-2xl max-w-2xl w-full overflow-hidden text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-5 py-3">
          <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
            <Radio className="w-5 h-5" />
            Pokégear • Y-Comm Link
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white"
            aria-label="Close Y-Comm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid md:grid-cols-2 gap-4">
          {/* Online Trainers */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Online Trainers ({onlinePlayers.length})
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {onlinePlayers.length === 0 ? (
                <div className="text-xs text-slate-400 bg-slate-900/70 rounded-lg p-3">
                  No other trainers connected right now. Share your local server or open a second tab to see trainers live!
                </div>
              ) : (
                onlinePlayers.map((p) => {
                  const isSelf = selfId ? p.id === selfId : p.name === selfName;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between bg-slate-900/80 border border-slate-700/80 px-3 py-2 rounded-lg text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">
                          {p.name} {isSelf && <span className="text-[10px] text-emerald-400">(You)</span>}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase">{p.region}</div>
                      </div>
                      {!isSelf && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onChallengePvP(p.id, p.name)}
                            className="pixel-btn bg-amber-500 text-slate-950 font-bold px-2 py-1 rounded text-[10px] flex items-center gap-1"
                          >
                            <Swords className="w-3 h-3" /> PvP
                          </button>
                          {leadPokemon && (
                            <button
                              onClick={() => onOfferTrade(p.id, p.name, leadPokemon)}
                              className="pixel-btn bg-indigo-600 text-white px-2 py-1 rounded text-[10px] flex items-center gap-1"
                              title={`Offer ${leadPokemon.nickname}`}
                            >
                              <ArrowLeftRight className="w-3 h-3" /> Trade
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Global Trainer Chat */}
          <div className="flex flex-col space-y-2">
            <div className="text-xs font-bold text-emerald-300">Link Chat</div>
            <div className="flex-1 min-h-48 max-h-52 overflow-y-auto bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 space-y-1.5 text-xs">
              {chatMessages.length === 0 ? (
                <div className="text-slate-500 italic">Say hello to trainers across all 9 regions...</div>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id}>
                    <span className="font-bold text-amber-300">{m.name}: </span>
                    <span className="text-slate-200">{m.text}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSubmit} className="flex gap-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Send message..."
                maxLength={120}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="pixel-btn bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
