"use client";

import React, { useState } from "react";
import { Heart, Droplets, Smile, PhoneCall, Sparkles, Milk } from "lucide-react";
import { AppState } from "@/types/app";

interface MotherModuleProps {
  state: AppState;
  daysPostpartum: number;
  updateState: (newState: AppState) => void;
}

export default function MotherModule({ state, daysPostpartum, updateState }: MotherModuleProps) {
  const [painLevel, setPainLevel] = useState(2);
  const [lochia, setLochia] = useState("Normal / Azalan");
  const [journal, setJournal] = useState("");
  const [pumpedMl, setPumpedMl] = useState("80");
  const [pumpList, setPumpList] = useState<{ id: string; ml: string; storage: string; time: string }[]>([]);

  const moods: ("Mutlu" | "Sakin" | "Yorgun" | "Kaygılı" | "Hassas")[] = [
    "Mutlu",
    "Sakin",
    "Yorgun",
    "Kaygılı",
    "Hassas",
  ];

  const handleAddPump = (storage: string) => {
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    setPumpList([{ id: crypto.randomUUID(), ml: pumpedMl, storage, time: now }, ...pumpList]);
  };

  return (
    <div className="space-y-4">
      {/* Lohusalık Günü Kartı */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-brand-pink to-brand-beige border border-brand-beige">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-brand-pinkDark">Lohusalık Takvimi</span>
            <h3 className="text-xl font-bold mt-0.5">Doğum Sonrası {daysPostpartum}. Gün</h3>
            <p className="text-xs text-stone-600 mt-1">
              Bedeninizin toparlanması zaman alır; kendinize şefkat gösterin.
            </p>
          </div>
          <Heart className="w-8 h-8 text-brand-pinkDark fill-brand-pinkDark/20" />
        </div>
      </div>

      {/* A. Fiziksel Durum & Ağrı / Loşi Takibi */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
        <h4 className="text-sm font-bold text-brand-pinkDark flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" /> Günlük Fiziksel İyileşme
        </h4>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Ağrı Seviyesi</span>
            <span className="font-bold">{painLevel} / 10</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            value={painLevel}
            onChange={(e) => setPainLevel(Number(e.target.value))}
            className="w-full accent-brand-pinkDark"
          />
        </div>
        <div>
          <label className="text-xs text-stone-500 block mb-1">Kanama (Loşi) Durumu</label>
          <select
            value={lochia}
            onChange={(e) => setLochia(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
          >
            <option>Normal / Azalan</option>
            <option>Hafif Lekelenme</option>
            <option>Yoğun (Doktora Danışılmalı)</option>
          </select>
        </div>
      </div>

      {/* B. Anne Su Tüketimi */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-brand-blue text-brand-blueDark">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Günlük Su Hedefi</p>
            <p className="text-base font-bold">
              {state.mother.waterConsumedMl} / {state.mother.waterGoalMl} ml
            </p>
          </div>
        </div>
        <button
          onClick={() =>
            updateState({
              ...state,
              mother: { ...state.mother, waterConsumedMl: state.mother.waterConsumedMl + 250 },
            })
          }
          className="px-3.5 py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold"
        >
          +250 ml
        </button>
      </div>

      {/* D. Süt Sağma ve Saklama */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
        <h4 className="text-sm font-bold text-brand-blueDark flex items-center gap-1.5">
          <Milk className="w-4 h-4" /> Süt Sağma & Saklama Kaydı
        </h4>
        <div className="flex gap-2">
          <input
            type="number"
            value={pumpedMl}
            onChange={(e) => setPumpedMl(e.target.value)}
            className="w-24 rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
            placeholder="ml"
          />
          <button
            onClick={() => handleAddPump("Buzdolabı (+4°C)")}
            className="flex-1 py-2 rounded-xl bg-brand-blue text-brand-blueDark text-xs font-bold"
          >
            + Dolaba Koy
          </button>
          <button
            onClick={() => handleAddPump("Derin Dondurucu")}
            className="flex-1 py-2 rounded-xl bg-brand-pink text-brand-pinkDark text-xs font-bold"
          >
            + Dondurucu
          </button>
        </div>
        {pumpList.map((item) => (
          <div key={item.id} className="flex justify-between text-xs py-1.5 border-t border-brand-beige">
            <span className="font-semibold">{item.ml} ml • {item.storage}</span>
            <span className="text-stone-400">{item.time}</span>
          </div>
        ))}
      </div>

      {/* E. Psikolojik ve Duygusal Durum Takibi */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
        <h4 className="text-sm font-bold text-brand-pinkDark flex items-center gap-1.5">
          <Smile className="w-4 h-4" /> Bugün Kendinizi Nasıl Hissediyorsunuz?
        </h4>
        <div className="flex flex-wrap gap-2">
          {moods.map((m) => (
            <button
              key={m}
              onClick={() => updateState({ ...state, mother: { ...state.mother, mood: m } })}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                state.mother.mood === m
                  ? "bg-brand-pinkDark text-white"
                  : "bg-brand-cream text-stone-600 border border-brand-beige"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <textarea
          rows={2}
          value={journal}
          onChange={(e) => setJournal(e.target.value)}
          placeholder="Duygularınızı özgürce buraya yazabilirsiniz..."
          className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
        />

        {/* Sağlık Güvenliği & Acil Destek Yönlendirmesi */}
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <PhoneCall className="w-4 h-4 text-rose-600" /> Önemli Sağlık ve Destek Bilgilendirmesi
          </p>
          <p className="text-[11px] leading-relaxed">
            Bu alan tıbbi teşhis koymaz. Şiddetli kanama, yüksek ateş, nefes darlığı, şiddetli baş ağrısı veya yoğun umutsuzluk / kendine ya da bebeğe zarar verme düşüncesi hissederseniz vakit kaybetmeden <strong>112 Acil</strong> veya <strong>ALO 183 Sosyal Destek Hattı</strong> ile iletişime geçiniz.
          </p>
        </div>
      </div>
    </div>
  );
}
