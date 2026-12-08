"use client";

import React from "react";
import { Download, Printer, Trash2, ShieldCheck, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppState, BabyProfile } from "@/types/app";

interface ReportsModuleProps {
  state: AppState;
  activeBaby: BabyProfile;
  onResetAll: () => void;
}

export default function ReportsModule({ state, activeBaby, onResetAll }: ReportsModuleProps) {
  const babyFeedings = state.feedings.filter((f) => f.babyId === activeBaby.id);
  const babySleeps = state.sleeps.filter((s) => s.babyId === activeBaby.id);
  const babyDiapers = state.diapers.filter((d) => d.babyId === activeBaby.id);
  const completedVax = state.completedVaccines?.[activeBaby.id] || [];

  const summaryChartData = [
    { name: "Beslenme", adet: babyFeedings.length },
    { name: "Uyku (Kayıt)", adet: babySleeps.length },
    { name: "Bez Değişimi", adet: babyDiapers.length },
    { name: "Tamamlanan Aşı", adet: completedVax.length },
  ];

  // KVKK Veri Dışa Aktarma (JSON)
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `anne-bebek-verilerim-${activeBaby.name}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-brand-ink flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-brand-pinkDark" /> {activeBaby.name} - Genel Aktivite Özeti
          </h3>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-brand-blue text-brand-blueDark text-xs font-bold flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" /> PDF / Yazdır
          </button>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summaryChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="adet" fill="#DB2777" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Doktor Kontrolü İçin Özet Kart */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-2 text-xs">
        <h4 className="font-bold text-stone-700">Doktor Ziyareti Özet Kartı</h4>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded-2xl bg-brand-cream">
            <span className="text-stone-400 block">Doğum / Güncel Kilo</span>
            <strong>{activeBaby.birthWeight} kg → {activeBaby.currentWeight} kg</strong>
          </div>
          <div className="p-2.5 rounded-2xl bg-brand-cream">
            <span className="text-stone-400 block">Doğum / Güncel Boy</span>
            <strong>{activeBaby.birthHeight} cm → {activeBaby.currentHeight} cm</strong>
          </div>
          <div className="p-2.5 rounded-2xl bg-brand-cream">
            <span className="text-stone-400 block">Anne Su Tüketimi</span>
            <strong>{state.mother.waterConsumedMl} ml</strong>
          </div>
          <div className="p-2.5 rounded-2xl bg-brand-cream">
            <span className="text-stone-400 block">Anne Ruh Hali</span>
            <strong>{state.mother.mood}</strong>
          </div>
        </div>
      </div>

      {/* KVKK Veri Gizliliği, Dışa Aktarma ve Silme */}
      <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-3">
        <div className="flex items-center gap-2 text-brand-greenDark text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>KVKK ve Kişisel Sağlık Verileri Yönetimi</span>
        </div>
        <p className="text-[11px] text-stone-500">
          Verileriniz cihazınızda güvenle saklanır ve üçüncü taraflarla paylaşılmaz. İstediğiniz an yedekleyebilir veya kalıcı olarak silebilirsiniz.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportData}
            className="py-2.5 px-3 rounded-xl bg-brand-beige text-brand-ink text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Verileri İndir
          </button>
          <button
            onClick={() => {
              if (confirm("Tüm anne ve bebek verileriniz kalıcı olarak silinecek. Emin misiniz?")) {
                onResetAll();
              }
            }}
            className="py-2.5 px-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Verileri Sil
          </button>
        </div>
      </div>
    </div>
  );
}
