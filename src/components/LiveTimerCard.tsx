"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, CheckCircle2, RotateCcw, Timer } from "lucide-react";

interface LiveTimerCardProps {
  onSaveFeeding: (side: "Anne Sütü (Sol)" | "Anne Sütü (Sağ)", minutes: number) => void;
  onSaveSleep: (minutes: number) => void;
}

export default function LiveTimerCard({ onSaveFeeding, onSaveSleep }: LiveTimerCardProps) {
  const [mode, setMode] = useState<"sol" | "sag" | "uyku">("sol");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleComplete = () => {
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (mode === "sol") onSaveFeeding("Anne Sütü (Sol)", minutes);
    if (mode === "sag") onSaveFeeding("Anne Sütü (Sağ)", minutes);
    if (mode === "uyku") onSaveSleep(minutes);
    setRunning(false);
    setSeconds(0);
  };

  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-stone-900 border border-brand-beige dark:border-stone-800 shadow-soft space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-brand-pink text-brand-pinkDark">
            <Timer className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold">Canlı Sayaç</span>
        </div>

        <div className="flex bg-brand-beige dark:bg-stone-800 p-0.5 rounded-xl text-[11px] font-semibold">
          <button
            onClick={() => { setMode("sol"); setRunning(false); setSeconds(0); }}
            className={`px-2.5 py-1 rounded-lg transition ${mode === "sol" ? "bg-white dark:bg-stone-700 text-brand-pinkDark shadow-sm" : "text-stone-500"}`}
          >
            Sol Meme
          </button>
          <button
            onClick={() => { setMode("sag"); setRunning(false); setSeconds(0); }}
            className={`px-2.5 py-1 rounded-lg transition ${mode === "sag" ? "bg-white dark:bg-stone-700 text-brand-pinkDark shadow-sm" : "text-stone-500"}`}
          >
            Sağ Meme
          </button>
          <button
            onClick={() => { setMode("uyku"); setRunning(false); setSeconds(0); }}
            className={`px-2.5 py-1 rounded-lg transition ${mode === "uyku" ? "bg-white dark:bg-stone-700 text-brand-blueDark shadow-sm" : "text-stone-500"}`}
          >
            Uyku
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between bg-brand-cream dark:bg-stone-800/80 px-4 py-3 rounded-2xl">
        <div className="font-mono text-2xl font-bold tracking-wider text-brand-ink dark:text-stone-100">
          {formatTime(seconds)}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning(!running)}
            className={`p-2.5 rounded-xl text-white shadow-sm transition active:scale-95 ${
              running ? "bg-amber-500" : "bg-brand-pinkDark"
            }`}
            title={running ? "Duraklat" : "Başlat"}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {seconds > 0 && (
            <>
              <button
                onClick={handleComplete}
                className="px-3 py-2 rounded-xl bg-brand-greenDark text-white text-xs font-bold flex items-center gap-1 shadow-sm active:scale-95"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Kaydet
              </button>
              <button
                onClick={() => { setRunning(false); setSeconds(0); }}
                className="p-2 rounded-xl bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300"
                title="Sıfırla"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
