"use client";

import React, { useMemo, useState } from "react";
import { chiptune } from "@/audio/chiptune";

interface VoltorbFlipGameProps {
  onEarnMoney: (amount: number) => void;
  onLog: (msg: string) => void;
}

type CellValue = 0 | 1 | 2 | 3;

interface CellState {
  value: CellValue;
  revealed: boolean;
  flagged: boolean;
}

function generateBoard(level: number): CellState[][] {
  const board: CellState[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => ({ value: 1 as CellValue, revealed: false, flagged: false }))
  );

  const voltorbCount = Math.min(8, 4 + level);
  const twosCount = 4 + Math.min(3, level);
  const threesCount = 2 + Math.min(2, Math.floor(level / 2));

  const coords: [number, number][] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) coords.push([r, c]);
  }
  coords.sort(() => Math.random() - 0.5);

  let idx = 0;
  for (let i = 0; i < voltorbCount; i++, idx++) board[coords[idx][0]][coords[idx][1]].value = 0;
  for (let i = 0; i < twosCount; i++, idx++) board[coords[idx][0]][coords[idx][1]].value = 2;
  for (let i = 0; i < threesCount; i++, idx++) board[coords[idx][0]][coords[idx][1]].value = 3;
  return board;
}

export default function VoltorbFlipGame({ onEarnMoney, onLog }: VoltorbFlipGameProps) {
  const [level, setLevel] = useState(1);
  const [board, setBoard] = useState<CellState[][]>(() => generateBoard(1));
  const [coins, setCoins] = useState(0);
  const [memoMode, setMemoMode] = useState(false);
  const [busted, setBusted] = useState(false);

  const stats = useMemo(() => {
    const rowSum = board.map((row) => row.reduce((s, c) => s + c.value, 0));
    const rowVoltorbs = board.map((row) => row.filter((c) => c.value === 0).length);
    const colSum = Array.from({ length: 5 }, (_, c) =>
      board.reduce((s, row) => s + row[c].value, 0)
    );
    const colVoltorbs = Array.from({ length: 5 }, (_, c) =>
      board.filter((row) => row[c].value === 0).length
    );
    const remainingMultipliers = board
      .flat()
      .filter((c) => !c.revealed && (c.value === 2 || c.value === 3)).length;
    return { rowSum, rowVoltorbs, colSum, colVoltorbs, remainingMultipliers };
  }, [board]);

  const handleCellClick = (r: number, c: number) => {
    if (busted) return;
    const cell = board[r][c];
    if (cell.revealed) return;

    if (memoMode) {
      chiptune.playBlip();
      const next = board.map((row, ri) =>
        row.map((item, ci) => (ri === r && ci === c ? { ...item, flagged: !item.flagged } : item))
      );
      setBoard(next);
      return;
    }

    const next = board.map((row, ri) =>
      row.map((item, ci) => (ri === r && ci === c ? { ...item, revealed: true, flagged: false } : item))
    );
    setBoard(next);

    if (cell.value === 0) {
      chiptune.playHit(true);
      setBusted(true);
      setCoins(0);
      setBoard(next.map((row) => row.map((item) => ({ ...item, revealed: true }))));
      onLog("💥 Voltorb exploded! Your round coins were lost—start a fresh board!");
      return;
    }

    chiptune.playBlip();
    const nextCoins = coins === 0 ? cell.value * 25 : coins * cell.value;
    setCoins(nextCoins);

    const remainingMult = next
      .flat()
      .filter((x) => !x.revealed && (x.value === 2 || x.value === 3)).length;
    if (remainingMult === 0) {
      chiptune.playHeal();
      const bonus = nextCoins + 250;
      onEarnMoney(bonus);
      onLog(`🎉 Board Cleared! Advancing to Lv.${level + 1} (+₽${bonus})!`);
      const nextLv = Math.min(5, level + 1);
      setLevel(nextLv);
      setBoard(generateBoard(nextLv));
      setCoins(0);
    }
  };

  const handleCashOut = () => {
    if (coins <= 0 || busted) return;
    chiptune.playHeal();
    onEarnMoney(coins);
    onLog(`💰 Cashed out ₽${coins} from Voltorb Flip!`);
    setCoins(0);
    setBoard(generateBoard(level));
  };

  const handleReset = () => {
    setBusted(false);
    setCoins(0);
    setBoard(generateBoard(level));
  };

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-slate-800/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-emerald-300">VOLTORB FLIP • LV.{level}</span>
        <div className="flex items-center gap-2">
          <span className="bg-slate-950 px-2.5 py-1 rounded border border-amber-400/40 font-bold text-amber-300">
            Pot: ₽{coins}
          </span>
          <button
            onClick={() => setMemoMode(!memoMode)}
            className={`px-2.5 py-1 rounded font-bold ${
              memoMode ? "bg-amber-500 text-slate-950" : "bg-slate-700 text-slate-200"
            }`}
          >
            {memoMode ? "🚩 Flag: ON" : "🚩 Flag: OFF"}
          </button>
          <button
            disabled={coins <= 0 || busted}
            onClick={handleCashOut}
            className="px-2.5 py-1 rounded bg-emerald-500 disabled:opacity-45 text-slate-950 font-bold"
          >
            Cash Out
          </button>
          <button
            onClick={handleReset}
            className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold"
          >
            New Board
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="grid grid-cols-6 gap-1.5 w-fit bg-emerald-950/60 p-3 rounded-xl border border-emerald-500/40">
          {board.map((row, r) => (
            <React.Fragment key={r}>
              {row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`w-10 h-10 rounded-lg font-extrabold text-xs border-2 transition flex items-center justify-center ${
                    cell.revealed
                      ? cell.value === 0
                        ? "bg-rose-600 border-rose-300 text-white"
                        : cell.value >= 2
                        ? "bg-amber-500 border-amber-200 text-slate-950"
                        : "bg-emerald-700 border-emerald-400 text-white"
                      : cell.flagged
                      ? "bg-rose-950 border-rose-400 text-rose-300"
                      : "bg-emerald-800 hover:bg-emerald-700 border-emerald-500/70 text-emerald-200"
                  }`}
                >
                  {cell.revealed ? (cell.value === 0 ? "💥" : `x${cell.value}`) : cell.flagged ? "🚩" : "?"}
                </button>
              ))}
              <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex flex-col items-center justify-center text-[10px] leading-tight">
                <span className="font-bold text-amber-300">{stats.rowSum[r]}</span>
                <span className="text-rose-400">💣{stats.rowVoltorbs[r]}</span>
              </div>
            </React.Fragment>
          ))}

          {Array.from({ length: 5 }, (_, c) => (
            <div
              key={`col-${c}`}
              className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex flex-col items-center justify-center text-[10px] leading-tight"
            >
              <span className="font-bold text-amber-300">{stats.colSum[c]}</span>
              <span className="text-rose-400">💣{stats.colVoltorbs[c]}</span>
            </div>
          ))}
          <div className="w-10 h-10 rounded-lg bg-slate-950 border border-emerald-500/30 flex items-center justify-center text-[9px] text-emerald-300 font-bold text-center">
            {stats.remainingMultipliers} left
          </div>
        </div>
      </div>
    </div>
  );
}
