"use client";

import React, { useState } from "react";
import { Stethoscope, Camera, Plus, Trash2 } from "lucide-react";
import { AppState, BabyProfile, DoctorNote, MemoryItem } from "@/types/app";

interface Props {
  state: AppState;
  activeBaby: BabyProfile;
  updateState: (newState: AppState) => void;
}

export default function MemoriesAndDoctorCard({ state, activeBaby, updateState }: Props) {
  const [subTab, setSubTab] = useState<"doctor" | "memory">("doctor");
  const [doctorName, setDoctorName] = useState("");
  const [questions, setQuestions] = useState("");
  const [notes, setNotes] = useState("");

  const [memTitle, setMemTitle] = useState("");
  const [memNote, setMemNote] = useState("");
  const [memEmoji, setMemEmoji] = useState("🌟");

  const babyDoctorNotes = (state.doctorNotes || []).filter((n) => n.babyId === activeBaby.id);
  const babyMemories = (state.memories || []).filter((m) => m.babyId === activeBaby.id);

  const handleAddDoctorNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questions && !notes) return;
    const newItem: DoctorNote = {
      id: crypto.randomUUID(),
      babyId: activeBaby.id,
      date: new Date().toLocaleDateString("tr-TR"),
      doctorName: doctorName || "Çocuk Doktoru Kontrolü",
      questions,
      notes,
    };
    updateState({
      ...state,
      doctorNotes: [newItem, ...(state.doctorNotes || [])],
    });
    setDoctorName("");
    setQuestions("");
    setNotes("");
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle) return;
    const newMem: MemoryItem = {
      id: crypto.randomUUID(),
      babyId: activeBaby.id,
      date: new Date().toLocaleDateString("tr-TR"),
      title: memTitle,
      note: memNote,
      emoji: memEmoji,
    };
    updateState({
      ...state,
      memories: [newMem, ...(state.memories || [])],
    });
    setMemTitle("");
    setMemNote("");
  };

  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-stone-900 border border-brand-beige dark:border-stone-800 shadow-soft space-y-3.5">
      <div className="grid grid-cols-2 bg-brand-beige dark:bg-stone-800 p-1 rounded-2xl">
        <button
          onClick={() => setSubTab("doctor")}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            subTab === "doctor"
              ? "bg-white dark:bg-stone-700 text-brand-blueDark shadow-sm"
              : "text-stone-500"
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" /> Doktor Notları
        </button>
        <button
          onClick={() => setSubTab("memory")}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            subTab === "memory"
              ? "bg-white dark:bg-stone-700 text-brand-pinkDark shadow-sm"
              : "text-stone-500"
          }`}
        >
          <Camera className="w-3.5 h-3.5" /> Anı Günlüğü
        </button>
      </div>

      {subTab === "doctor" ? (
        <div className="space-y-3">
          <form onSubmit={handleAddDoctorNote} className="space-y-2">
            <input
              type="text"
              placeholder="Doktor / Hastane Adı (İsteğe bağlı)"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200"
            />
            <input
              type="text"
              placeholder="Doktora sorulacak sorular (Örn: D vitamini dozu...)"
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200"
            />
            <textarea
              rows={2}
              placeholder="Muayene sonucu ve doktor önerileri..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-blueDark text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Randevu Notu Kaydet
            </button>
          </form>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {babyDoctorNotes.map((item) => (
              <div key={item.id} className="p-3 rounded-2xl bg-brand-blue/40 text-xs space-y-1 relative">
                <div className="flex items-center justify-between font-bold text-brand-blueDark">
                  <span>🩺 {item.doctorName}</span>
                  <span className="text-[10px] opacity-75">{item.date}</span>
                </div>
                {item.questions && <p><strong>Sorular:</strong> {item.questions}</p>}
                {item.notes && <p><strong>Not:</strong> {item.notes}</p>}
                <button
                  onClick={() =>
                    updateState({
                      ...state,
                      doctorNotes: (state.doctorNotes || []).filter((n) => n.id !== item.id),
                    })
                  }
                  className="text-[10px] text-rose-500 flex items-center gap-0.5 pt-1"
                >
                  <Trash2 className="w-3 h-3" /> Sil
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <form onSubmit={handleAddMemory} className="space-y-2">
            <div className="flex gap-2">
              <select
                value={memEmoji}
                onChange={(e) => setMemEmoji(e.target.value)}
                className="rounded-xl px-2.5 py-2 text-sm bg-brand-cream border border-stone-200"
              >
                <option value="🌟">🌟</option>
                <option value="👣">👣</option>
                <option value="😊">😊</option>
                <option value="🍼">🍼</option>
                <option value="🎂">🎂</option>
              </select>
              <input
                type="text"
                required
                placeholder="Anı başlığı (Örn: İlk gülümseme)"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                className="flex-1 rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200"
              />
            </div>
            <input
              type="text"
              placeholder="Bugüne dair küçük bir not..."
              value={memNote}
              onChange={(e) => setMemNote(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-pinkDark text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Anıyı Ölümsüzleştir
            </button>
          </form>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {babyMemories.map((m) => (
              <div key={m.id} className="p-3 rounded-2xl bg-brand-pink/40 text-xs flex items-start justify-between gap-2">
                <div className="flex gap-2.5">
                  <span className="text-xl">{m.emoji}</span>
                  <div>
                    <p className="font-bold">{m.title}</p>
                    {m.note && <p className="text-[11px] opacity-85 mt-0.5">{m.note}</p>}
                    <span className="text-[10px] opacity-65">{m.date}</span>
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateState({
                      ...state,
                      memories: (state.memories || []).filter((x) => x.id !== m.id),
                    })
                  }
                  className="text-rose-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
