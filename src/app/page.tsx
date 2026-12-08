"use client";

import React, { useEffect, useState } from "react";
import {
  Baby,
  Heart,
  Home,
  Bell,
  BarChart3,
  Plus,
  Droplets,
  Moon,
  Sun,
  Utensils,
  Sparkles,
  Scale,
  CalendarHeart,
  LogOut,
  Users,
  Cloud,
} from "lucide-react";
import AuthScreen from "@/components/AuthScreen";
import BabyModule from "@/components/BabyModule";
import MotherModule from "@/components/MotherModule";
import RemindersModule from "@/components/RemindersModule";
import ReportsModule from "@/components/ReportsModule";
import { AppState, BabyProfile, MotherProfile } from "@/types/app";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const STORAGE_KEY = "anne_bebek_app_v1";

export default function DashboardPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [activeTab, setActiveTab] = useState<"home" | "baby" | "mother" | "reminders" | "reports">("home");
  const [darkMode, setDarkMode] = useState(false);
  const [showAddBaby, setShowAddBaby] = useState(false);
  const [showCaregiverModal, setShowCaregiverModal] = useState(false);
  const [caregiverEmail, setCaregiverEmail] = useState("");
  const [caregivers, setCaregivers] = useState<string[]>([]);
  const [newBabyName, setNewBabyName] = useState("");
  const [newBabyDate, setNewBabyDate] = useState("");

  useEffect(() => {
    const savedDark = localStorage.getItem("anne_bebek_dark") === "true";
    setDarkMode(savedDark);
    if (savedDark) document.documentElement.classList.add("dark");

    const savedCaregivers = localStorage.getItem("anne_bebek_caregivers");
    if (savedCaregivers) setCaregivers(JSON.parse(savedCaregivers));

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setState({
        completedVaccines: {},
        growthLogs: [],
        milestones: [],
        medications: [],
        ...parsed,
      });
    } else {
      setState({
        isAuthenticated: false,
        mother: {
          name: "",
          email: "",
          waterGoalMl: 2500,
          waterConsumedMl: 1000,
          mood: "Mutlu",
          sleepHours: 6,
        },
        babies: [],
        activeBabyId: "",
        feedings: [],
        sleeps: [],
        diapers: [],
        completedVaccines: {},
        growthLogs: [],
        milestones: [],
        medications: [],
      });
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("anne_bebek_dark", String(next));
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const updateState = async (newState: AppState) => {
    setState(newState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));

    // Supabase bağlıysa buluta otomatik yedekle
    if (isSupabaseConfigured && supabase && newState.mother.email) {
      await supabase.from("user_states").upsert(
        {
          email: newState.mother.email,
          payload: newState,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
    }
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("anne_bebek_reminders_v1");
    window.location.reload();
  };

  if (!state) return null;

if (!state.isAuthenticated) {
    return (
      <AuthScreen
        onComplete={(mother: MotherProfile, baby: BabyProfile, restoredState?: AppState) => {
          if (restoredState) {
            updateState(restoredState);
          } else {
            updateState({
              ...state,
              isAuthenticated: true,
              mother,
              babies: [baby],
              activeBabyId: baby.id,
            });
          }
        }}
      />
    );
  }

  const activeBaby =
    state.babies.find((b) => b.id === state.activeBabyId) || state.babies[0];

  const calculateDaysOld = (dateStr: string) => {
    const birth = new Date(dateStr);
    const today = new Date();
    return Math.max(0, Math.floor((today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)));
  };

  const daysOld = activeBaby ? calculateDaysOld(activeBaby.birthDate) : 0;
  const babyFeedings = state.feedings.filter((f) => f.babyId === activeBaby?.id);
  const babySleeps = state.sleeps.filter((s) => s.babyId === activeBaby?.id);
  const babyDiapers = state.diapers.filter((d) => d.babyId === activeBaby?.id);
  const totalSleepMinutes = babySleeps.reduce((acc, s) => acc + s.durationMinutes, 0);

  const addQuickFeeding = (type: "Anne Sütü (Sağ)" | "Anne Sütü (Sol)" | "Biberon Mama", detail: string) => {
    if (!activeBaby) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      feedings: [
        { id: crypto.randomUUID(), babyId: activeBaby.id, type, amountOrDuration: detail, time: now },
        ...state.feedings,
      ],
    });
  };

  const addQuickSleep = (period: "Gündüz" | "Gece", minutes: number) => {
    if (!activeBaby) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      sleeps: [
        { id: crypto.randomUUID(), babyId: activeBaby.id, period, durationMinutes: minutes, time: now },
        ...state.sleeps,
      ],
    });
  };

  const addQuickDiaper = (type: "Islak" | "Kirli") => {
    if (!activeBaby) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    updateState({
      ...state,
      diapers: [{ id: crypto.randomUUID(), babyId: activeBaby.id, type, time: now }, ...state.diapers],
    });
  };

  const handleAddAnotherBaby = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBabyName || !newBabyDate) return;
    const newBaby: BabyProfile = {
      id: crypto.randomUUID(),
      name: newBabyName,
      birthDate: newBabyDate,
      birthWeek: "39",
      birthWeight: "3.20",
      birthHeight: "50",
      currentWeight: "3.20",
      currentHeight: "50",
    };
    updateState({
      ...state,
      babies: [...state.babies, newBaby],
      activeBabyId: newBaby.id,
    });
    setNewBabyName("");
    setNewBabyDate("");
    setShowAddBaby(false);
  };

  const handleAddCaregiver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caregiverEmail) return;
    const updated = [...caregivers, caregiverEmail];
    setCaregivers(updated);
    localStorage.setItem("anne_bebek_caregivers", JSON.stringify(updated));
    setCaregiverEmail("");
  };

  return (
    <div className="min-h-screen bg-brand-cream dark:bg-stone-900 text-brand-ink dark:text-stone-100 transition-colors">
      <header className="px-5 pt-6 pb-4 bg-white/85 dark:bg-stone-900/90 backdrop-blur-md border-b border-brand-beige dark:border-stone-800 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
              Merhaba, {state.mother.name} Anne 🌸
              {isSupabaseConfigured && <Cloud className="w-3.5 h-3.5 text-brand-greenDark" />}
            </p>
            <h1 className="text-lg font-bold">Anne & Bebek Paneli</h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowCaregiverModal(!showCaregiverModal)}
              title="Bakım Veren Yetkilendir"
              className="p-2 rounded-full bg-brand-beige dark:bg-stone-800 text-stone-600 dark:text-stone-300"
            >
              <Users className="w-4 h-4" />
            </button>
            <button
              onClick={toggleDarkMode}
              title="Karanlık / Aydınlık Mod"
              className="p-2 rounded-full bg-brand-beige dark:bg-stone-800 text-stone-600 dark:text-stone-300"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => updateState({ ...state, isAuthenticated: false })}
              title="Çıkış Yap"
              className="p-2 rounded-full bg-brand-beige dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-brand-pinkDark"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bakım Veren Paylaşım Paneli */}
        {showCaregiverModal && (
          <div className="mt-3 p-3.5 rounded-2xl bg-brand-pink/50 dark:bg-stone-800 border border-brand-beige dark:border-stone-700 space-y-2">
            <p className="text-xs font-bold text-brand-pinkDark">Bakım Veren (Baba / Aile) Yetkilendirme</p>
            <form onSubmit={handleAddCaregiver} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="Bakım veren e-posta adresi"
                value={caregiverEmail}
                onChange={(e) => setCaregiverEmail(e.target.value)}
                className="flex-1 rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
              />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-brand-pinkDark text-white text-xs font-bold">
                Yetki Ver
              </button>
            </form>
            {caregivers.length > 0 && (
              <div className="text-[11px] text-stone-600 dark:text-stone-300">
                Yetkili Kişiler: {caregivers.join(", ")}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar">
          {state.babies.map((baby) => (
            <button
              key={baby.id}
              onClick={() => updateState({ ...state, activeBabyId: baby.id })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                baby.id === activeBaby?.id
                  ? "bg-brand-blueDark text-white shadow-sm"
                  : "bg-brand-blue text-brand-blueDark"
              }`}
            >
              👶 {baby.name}
            </button>
          ))}
          <button
            onClick={() => setShowAddBaby(!showAddBaby)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-beige dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Bebek Ekle
          </button>
        </div>

        {showAddBaby && (
          <form onSubmit={handleAddAnotherBaby} className="mt-3 p-3 rounded-2xl bg-brand-beige dark:bg-stone-800 space-y-2">
            <p className="text-xs font-semibold">Yeni Bebek Profili Ekle</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Bebeğin adı"
                required
                value={newBabyName}
                onChange={(e) => setNewBabyName(e.target.value)}
                className="rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
              />
              <input
                type="date"
                required
                value={newBabyDate}
                onChange={(e) => setNewBabyDate(e.target.value)}
                className="rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
              />
            </div>
            <button type="submit" className="w-full py-1.5 rounded-xl bg-brand-blueDark text-white text-xs font-semibold">
              Kaydet
            </button>
          </form>
        )}
      </header>

      <main className="p-5 space-y-5">
        {activeTab === "home" && activeBaby && (
          <>
            <div className="p-5 rounded-4xl bg-gradient-to-br from-brand-blue via-white to-brand-pink dark:from-stone-800 dark:via-stone-800 dark:to-stone-900 border border-brand-beige dark:border-stone-700 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-stone-700 text-brand-blueDark dark:text-sky-300 text-xs font-bold">
                    {daysOld} Günlük ({Math.floor(daysOld / 30)} Aylık)
                  </span>
                  <h2 className="text-2xl font-bold mt-2">{activeBaby.name}</h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Lohusalık Günü: <strong>{daysOld + 1}. Gün</strong>
                  </p>
                </div>
                <div className="h-16 w-16 rounded-3xl bg-white dark:bg-stone-700 flex items-center justify-center shadow-sm text-3xl">
                  👶
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-white/85 dark:bg-stone-800/90 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                    <Scale className="w-3.5 h-3.5 text-brand-blueDark" /> Güncel Kilo
                  </div>
                  <p className="text-base font-bold mt-1">{activeBaby.currentWeight} kg</p>
                </div>
                <div className="bg-white/85 dark:bg-stone-800/90 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                    <Sparkles className="w-3.5 h-3.5 text-brand-pinkDark" /> Güncel Boy
                  </div>
                  <p className="text-base font-bold mt-1">{activeBaby.currentHeight} cm</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-stone-700 dark:text-stone-300 mb-2.5">Bebeğin Bugünkü Özeti</h3>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-3xl border border-brand-beige dark:border-stone-700 shadow-soft">
                  <Utensils className="w-4 h-4 text-brand-pinkDark mb-1.5" />
                  <p className="text-lg font-bold">{babyFeedings.length}</p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Beslenme</p>
                </div>
                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-3xl border border-brand-beige dark:border-stone-700 shadow-soft">
                  <Moon className="w-4 h-4 text-brand-blueDark mb-1.5" />
                  <p className="text-lg font-bold">
                    {Math.floor(totalSleepMinutes / 60)}s {totalSleepMinutes % 60}dk
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Toplam Uyku</p>
                </div>
                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-3xl border border-brand-beige dark:border-stone-700 shadow-soft">
                  <Baby className="w-4 h-4 text-brand-greenDark mb-1.5" />
                  <p className="text-lg font-bold">{babyDiapers.length}</p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Bez Değişimi</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-stone-800 p-4 rounded-3xl border border-brand-beige dark:border-stone-700 shadow-soft space-y-3">
              <h3 className="text-sm font-bold text-stone-700 dark:text-stone-200">Tek Dokunuşla Hızlı Kayıt</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => addQuickFeeding("Anne Sütü (Sol)", "15 dk")}
                  className="p-3 rounded-2xl bg-brand-pink text-brand-pinkDark text-xs font-semibold text-left hover:opacity-90"
                >
                  + Sol Meme (15 dk)
                </button>
                <button
                  onClick={() => addQuickFeeding("Anne Sütü (Sağ)", "15 dk")}
                  className="p-3 rounded-2xl bg-brand-pink text-brand-pinkDark text-xs font-semibold text-left hover:opacity-90"
                >
                  + Sağ Meme (15 dk)
                </button>
                <button
                  onClick={() => addQuickSleep("Gündüz", 45)}
                  className="p-3 rounded-2xl bg-brand-blue text-brand-blueDark text-xs font-semibold text-left hover:opacity-90"
                >
                  + 45 dk Uyku Ekle
                </button>
                <button
                  onClick={() => addQuickDiaper("Islak")}
                  className="p-3 rounded-2xl bg-brand-green text-brand-greenDark text-xs font-semibold text-left hover:opacity-90"
                >
                  + Islak Bez Değişimi
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-stone-800 p-4 rounded-3xl border border-brand-beige dark:border-stone-700 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-700 dark:text-stone-200">Annenin Bugünkü Durumu</h3>
                <span className="px-2.5 py-1 rounded-full bg-brand-pink text-brand-pinkDark text-xs font-semibold">
                  Ruh Hali: {state.mother.mood}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-brand-blue/50 dark:bg-stone-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Droplets className="w-5 h-5 text-brand-blueDark" />
                  <div>
                    <p className="text-xs font-semibold">Günlük Su Tüketimi</p>
                    <p className="text-sm font-bold text-brand-blueDark dark:text-sky-300">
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
                  className="px-3 py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold shadow-sm"
                >
                  +250 ml
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-brand-beige dark:bg-stone-700/50 flex items-center gap-3">
                <CalendarHeart className="w-5 h-5 text-brand-pinkDark shrink-0" />
                <div>
                  <p className="text-xs font-bold">T.C. Sağlık Bakanlığı Aşı Takvimi</p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-300">
                    Tüm aşıları görüntülemek ve işaretlemek için alttaki <strong>Bebek &gt; Aşılar</strong> sekmesine geçin.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "baby" && activeBaby && (
          <BabyModule state={state} activeBaby={activeBaby} updateState={updateState} />
        )}

        {activeTab === "mother" && (
          <MotherModule state={state} daysPostpartum={daysOld + 1} updateState={updateState} />
        )}

        {activeTab === "reminders" && <RemindersModule />}

        {activeTab === "reports" && activeBaby && (
          <ReportsModule state={state} activeBaby={activeBaby} onResetAll={resetAllData} />
        )}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-brand-beige dark:border-stone-800 px-3 py-2.5 flex items-center justify-around z-30">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === "home" ? "text-brand-pinkDark" : "text-stone-400"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Özet</span>
        </button>
        <button
          onClick={() => setActiveTab("baby")}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === "baby" ? "text-brand-blueDark" : "text-stone-400"
          }`}
        >
          <Baby className="w-5 h-5" />
          <span>Bebek</span>
        </button>
        <button
          onClick={() => setActiveTab("mother")}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === "mother" ? "text-brand-pinkDark" : "text-stone-400"
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Anne</span>
        </button>
        <button
          onClick={() => setActiveTab("reminders")}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === "reminders" ? "text-brand-pinkDark" : "text-stone-400"
          }`}
        >
          <Bell className="w-5 h-5" />
          <span>Hatırlatıcı</span>
        </button>
        <button
          onClick={() => setActiveTab("reports")}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === "reports" ? "text-brand-pinkDark" : "text-stone-400"
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Raporlar</span>
        </button>
      </nav>
    </div>
  );
}
