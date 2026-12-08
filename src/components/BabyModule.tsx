"use client";

import React, { useState } from "react";
import {
  Utensils,
  Moon,
  Baby,
  Syringe,
  TrendingUp,
  Sparkles,
  Pill,
  CheckCircle2,
  Circle,
  Plus,
  Info,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppState, BabyProfile } from "@/types/app";
import { TURKEY_VACCINE_SCHEDULE } from "@/lib/vaccineData";

interface BabyModuleProps {
  state: AppState;
  activeBaby: BabyProfile;
  updateState: (newState: AppState) => void;
}

type BabySubTab = "feeding" | "sleep" | "diaper" | "vaccine" | "growth" | "milestone" | "meds";

export default function BabyModule({ state, activeBaby, updateState }: BabyModuleProps) {
  const [subTab, setSubTab] = useState<BabySubTab>("feeding");

  // Form durumları
  const [feedType, setFeedType] = useState<"Anne Sütü (Sağ)" | "Anne Sütü (Sol)" | "Biberon Mama">("Anne Sütü (Sol)");
  const [feedValue, setFeedValue] = useState("15 dk");

  const [sleepPeriod, setSleepPeriod] = useState<"Gündüz" | "Gece">("Gündüz");
  const [sleepMinutes, setSleepMinutes] = useState("60");

  const [weightKg, setWeightKg] = useState(activeBaby.currentWeight);
  const [heightCm, setHeightCm] = useState(activeBaby.currentHeight);
  const [headCm, setHeadCm] = useState("36");

  const [mileCategory, setMileCategory] = useState<"Motor" | "Sosyal" | "Dil" | "Bilişsel">("Motor");
  const [mileTitle, setMileTitle] = useState("");
  const [mileNote, setMileNote] = useState("");

  const [medName, setMedName] = useState("D Vitamini Damla");
  const [medDosage, setMedDosage] = useState("Doktor önerisi doz");
  const [medFreq, setMedFreq] = useState("Günde 1 kez");

  // Filtrelenmiş veriler
  const feedings = state.feedings.filter((f) => f.babyId === activeBaby.id);
  const sleeps = state.sleeps.filter((s) => s.babyId === activeBaby.id);
  const diapers = state.diapers.filter((d) => d.babyId === activeBaby.id);
  const completedVax = state.completedVaccines?.[activeBaby.id] || [];
  const growthLogs = (state.growthLogs || []).filter((g) => g.babyId === activeBaby.id);
  const milestones = (state.milestones || []).filter((m) => m.babyId === activeBaby.id);
  const medications = (state.medications || []).filter((m) => m.babyId === activeBaby.id);

  // Grafik verisi
  const chartData = [
    {
      date: "Doğum",
      kilo: parseFloat(activeBaby.birthWeight) || 3.2,
      boy: parseFloat(activeBaby.birthHeight) || 50,
    },
    ...growthLogs.map((g) => ({
      date: g.date.slice(5),
      kilo: g.weightKg,
      boy: g.heightCm,
    })),
  ];

  // Kayıt fonksiyonları
  const handleAddFeeding = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      feedings: [
        { id: crypto.randomUUID(), babyId: activeBaby.id, type: feedType, amountOrDuration: feedValue, time: now },
        ...state.feedings,
      ],
    });
  };

  const handleAddSleep = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      sleeps: [
        {
          id: crypto.randomUUID(),
          babyId: activeBaby.id,
          period: sleepPeriod,
          durationMinutes: parseInt(sleepMinutes) || 30,
          time: now,
        },
        ...state.sleeps,
      ],
    });
  };

  const handleAddDiaper = (type: "Islak" | "Kirli" | "İkisi Birden") => {
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      diapers: [{ id: crypto.randomUUID(), babyId: activeBaby.id, type, time: now }, ...state.diapers],
    });
  };

  const toggleVaccine = (vaxId: string) => {
    const exists = completedVax.includes(vaxId);
    const updatedList = exists ? completedVax.filter((id) => id !== vaxId) : [...completedVax, vaxId];
    updateState({
      ...state,
      completedVaccines: {
        ...(state.completedVaccines || {}),
        [activeBaby.id]: updatedList,
      },
    });
  };

  const handleAddGrowth = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    const w = parseFloat(weightKg) || 3.5;
    const h = parseFloat(heightCm) || 52;
    const hc = parseFloat(headCm) || 36;

    const updatedBabies = state.babies.map((b) =>
      b.id === activeBaby.id ? { ...b, currentWeight: String(w), currentHeight: String(h) } : b
    );

    updateState({
      ...state,
      babies: updatedBabies,
      growthLogs: [
        ...(state.growthLogs || []),
        { id: crypto.randomUUID(), babyId: activeBaby.id, date: today, weightKg: w, heightCm: h, headCm: hc },
      ],
    });
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mileTitle) return;
    const today = new Date().toLocaleDateString("tr-TR");
    updateState({
      ...state,
      milestones: [
        {
          id: crypto.randomUUID(),
          babyId: activeBaby.id,
          category: mileCategory,
          title: mileTitle,
          note: mileNote,
          date: today,
        },
        ...(state.milestones || []),
      ],
    });
    setMileTitle("");
    setMileNote("");
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      medications: [
        {
          id: crypto.randomUUID(),
          babyId: activeBaby.id,
          name: medName,
          dosage: medDosage,
          frequency: medFreq,
          lastTaken: now,
        },
        ...(state.medications || []),
      ],
    });
  };

  const tabs: { id: BabySubTab; label: string; icon: React.ReactNode }[] = [
    { id: "feeding", label: "Beslenme", icon: <Utensils className="w-3.5 h-3.5" /> },
    { id: "sleep", label: "Uyku", icon: <Moon className="w-3.5 h-3.5" /> },
    { id: "diaper", label: "Bez", icon: <Baby className="w-3.5 h-3.5" /> },
    { id: "vaccine", label: "Aşılar", icon: <Syringe className="w-3.5 h-3.5" /> },
    { id: "growth", label: "Büyüme", icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: "milestone", label: "Gelişim", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "meds", label: "Vitamin", icon: <Pill className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Yatay Kaydırılabilir Alt Modül Menüsü */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${
              subTab === t.id
                ? "bg-brand-blueDark text-white shadow-sm"
                : "bg-white text-stone-600 border border-brand-beige"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* A. BESLENME TAKİBİ */}
      {subTab === "feeding" && (
        <div className="space-y-4">
          <form onSubmit={handleAddFeeding} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <h3 className="text-sm font-bold text-brand-blueDark">Beslenme Kaydı Ekle</h3>
            <div className="grid grid-cols-3 gap-2">
              {(["Anne Sütü (Sol)", "Anne Sütü (Sağ)", "Biberon Mama"] as const).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => {
                    setFeedType(type);
                    setFeedValue(type === "Biberon Mama" ? "90 ml" : "15 dk");
                  }}
                  className={`p-2 rounded-xl text-[11px] font-semibold border transition ${
                    feedType === type
                      ? "bg-brand-pink border-brand-pinkDark text-brand-pinkDark"
                      : "bg-brand-cream border-stone-200 text-stone-600"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={feedValue}
                onChange={(e) => setFeedValue(e.target.value)}
                placeholder={feedType === "Biberon Mama" ? "Miktar (ör: 90 ml)" : "Süre (ör: 15 dk)"}
                className="flex-1 rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold">
                Ekle
              </button>
            </div>
          </form>

          <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-2">
            <h4 className="text-xs font-bold text-stone-500">Bugünkü Beslenme Geçmişi ({feedings.length})</h4>
            {feedings.length === 0 && <p className="text-xs text-stone-400">Henüz kayıt eklenmedi.</p>}
            {feedings.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-2 border-b border-brand-beige last:border-0 text-xs">
                <span className="font-semibold">{f.type}</span>
                <span className="text-stone-500">{f.amountOrDuration} • {f.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* B. UYKU TAKİBİ */}
      {subTab === "sleep" && (
        <div className="space-y-4">
          <form onSubmit={handleAddSleep} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <h3 className="text-sm font-bold text-brand-blueDark">Uyku Kaydı Ekle</h3>
            <div className="grid grid-cols-2 gap-2">
              {(["Gündüz", "Gece"] as const).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setSleepPeriod(p)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    sleepPeriod === p
                      ? "bg-brand-blue border-brand-blueDark text-brand-blueDark"
                      : "bg-brand-cream border-stone-200 text-stone-600"
                  }`}
                >
                  {p === "Gündüz" ? "☀️ Gündüz Uykusu" : "🌙 Gece Uykusu"}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={sleepMinutes}
                onChange={(e) => setSleepMinutes(e.target.value)}
                placeholder="Süre (dakika)"
                className="flex-1 rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold">
                Kaydet
              </button>
            </div>
          </form>

          <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-2">
            <h4 className="text-xs font-bold text-stone-500">Uyku Geçmişi</h4>
            {sleeps.length === 0 && <p className="text-xs text-stone-400">Henüz uyku kaydı yok.</p>}
            {sleeps.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-brand-beige last:border-0 text-xs">
                <span className="font-semibold">{s.period} Uykusu</span>
                <span className="text-stone-500">{s.durationMinutes} dk • {s.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C. BEZ VE TUVALET TAKİBİ */}
      {subTab === "diaper" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <h3 className="text-sm font-bold text-brand-greenDark">Bez Değişimi Ekle</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleAddDiaper("Islak")}
                className="py-3 rounded-2xl bg-brand-blue text-brand-blueDark text-xs font-bold"
              >
                💧 Islak Bez
              </button>
              <button
                onClick={() => handleAddDiaper("Kirli")}
                className="py-3 rounded-2xl bg-brand-beige text-brand-ink text-xs font-bold"
              >
                💩 Kirli Bez
              </button>
              <button
                onClick={() => handleAddDiaper("İkisi Birden")}
                className="py-3 rounded-2xl bg-brand-green text-brand-greenDark text-xs font-bold"
              >
                ✨ İkisi Birden
              </button>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-2">
            <h4 className="text-xs font-bold text-stone-500">Günlük Bez İstatistikleri ({diapers.length})</h4>
            {diapers.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2 border-b border-brand-beige last:border-0 text-xs">
                <span className="font-semibold">{d.type}</span>
                <span className="text-stone-500">{d.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* D. AŞI TAKVİMİ (T.C. SAĞLIK BAKANLIĞI) */}
      {subTab === "vaccine" && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-brand-blue/60 flex items-start gap-2.5 text-xs text-stone-700">
            <Info className="w-4 h-4 text-brand-blueDark shrink-0 mt-0.5" />
            <span>
              T.C. Sağlık Bakanlığı Ulusal Çocukluk Çağı Aşı Takvimi esas alınmıştır. Kesin uygulama tarihi için Aile Sağlığı Merkezinize danışınız.
            </span>
          </div>

          {TURKEY_VACCINE_SCHEDULE.map((vax) => {
            const isDone = completedVax.includes(vax.id);
            return (
              <div
                key={vax.id}
                onClick={() => toggleVaccine(vax.id)}
                className={`p-4 rounded-3xl border transition cursor-pointer flex items-start gap-3 ${
                  isDone ? "bg-brand-green/50 border-brand-greenDark/30" : "bg-white border-brand-beige"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-brand-greenDark shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="text-[11px] font-bold text-brand-blueDark">{vax.monthLabel}</span>
                  <h4 className={`text-sm font-bold ${isDone ? "line-through text-stone-500" : "text-brand-ink"}`}>
                    {vax.name}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1">{vax.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* E. BOY, KİLO VE BAŞ ÇEVRESİ TAKİBİ */}
      {subTab === "growth" && (
        <div className="space-y-4">
          <form onSubmit={handleAddGrowth} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <h3 className="text-sm font-bold text-brand-blueDark">Yeni Ölçüm Ekle</h3>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] text-stone-500">Kilo (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-brand-cream px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-stone-500">Boy (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-brand-cream px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-stone-500">Baş (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  value={headCm}
                  onChange={(e) => setHeadCm(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-brand-cream px-2.5 py-2 text-xs"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-blueDark text-white text-xs font-bold">
              Ölçümü Kaydet
            </button>
          </form>

          <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft">
            <h4 className="text-xs font-bold text-stone-600 mb-3">Kilo Gelişim Grafiği (kg)</h4>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="kilo" stroke="#0284C7" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* F. GELİŞİM TAKİBİ VE ANI GÜNLÜĞÜ */}
      {subTab === "milestone" && (
        <div className="space-y-4">
          <form onSubmit={handleAddMilestone} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <h3 className="text-sm font-bold text-brand-pinkDark">Yeni Gelişim Adımı / Anı Ekle</h3>
            <div className="grid grid-cols-4 gap-1.5">
              {(["Motor", "Sosyal", "Dil", "Bilişsel"] as const).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setMileCategory(cat)}
                  className={`py-1.5 rounded-xl text-[11px] font-semibold ${
                    mileCategory === cat ? "bg-brand-pinkDark text-white" : "bg-brand-cream text-stone-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Örn: İlk kez gülümsedi, başını dik tuttu..."
              value={mileTitle}
              onChange={(e) => setMileTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Bugüne dair özel notunuz..."
              value={mileNote}
              onChange={(e) => setMileNote(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-pinkDark text-white text-xs font-bold">
              Anıyı Kaydet
            </button>
          </form>

          <div className="space-y-2.5">
            {milestones.map((m) => (
              <div key={m.id} className="bg-white p-4 rounded-3xl border border-brand-beige">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-pink text-brand-pinkDark font-bold">
                    {m.category} Gelişim
                  </span>
                  <span className="text-stone-400">{m.date}</span>
                </div>
                <h4 className="text-sm font-bold mt-1.5">{m.title}</h4>
                {m.note && <p className="text-xs text-stone-600 mt-1">{m.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* G. İLAÇ VE VİTAMİN TAKİBİ */}
      {subTab === "meds" && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Uygulama ilaç dozajı önermez. Yalnızca çocuk doktorunuzun reçete ettiği vitamin ve ilaçları takip etmek için kullanınız.
            </span>
          </div>

          <form onSubmit={handleAddMedication} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-2.5">
            <h3 className="text-sm font-bold text-brand-blueDark">Vitamin / İlaç Kullanım Kaydı</h3>
            <input
              type="text"
              placeholder="Vitamin / İlaç Adı"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Kullanım miktarı"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                className="rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Sıklık"
                value={medFreq}
                onChange={(e) => setMedFreq(e.target.value)}
                className="rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand-blueDark text-white text-xs font-bold flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Kullanıldı Olarak İşaretle
            </button>
          </form>

          <div className="bg-white p-4 rounded-3xl border border-brand-beige space-y-2">
            <h4 className="text-xs font-bold text-stone-500">Kullanım Geçmişi</h4>
            {medications.map((med) => (
              <div key={med.id} className="flex items-center justify-between py-2 border-b border-brand-beige last:border-0 text-xs">
                <div>
                  <p className="font-bold">{med.name}</p>
                  <p className="text-[11px] text-stone-500">{med.dosage} • {med.frequency}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-brand-green text-brand-greenDark font-semibold">
                  {med.lastTaken}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
