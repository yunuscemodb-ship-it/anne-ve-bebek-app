"use client";

import React, { useEffect, useRef, useState } from "react";
import { playNotificationSound } from "@/lib/soundPlayer";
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
import LiveTimerCard from "@/components/LiveTimerCard";
import MemoriesAndDoctorCard from "@/components/MemoriesAndDoctorCard";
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
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const lastTriggeredMinute = useRef<string>("");

  useEffect(() => {
    const savedDark = localStorage.getItem("anne_bebek_dark") === "true";
    setDarkMode(savedDark);
    if (savedDark) document.documentElement.classList.add("dark");

    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/anne-ve-bebek-app/sw.js").catch(() => {});
    }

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
        doctorNotes: [],
        memories: [],
        reminders: [],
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
        doctorNotes: [],
        memories: [],
        reminders: [],
      });
    }
  }, []);

  // Global Akıllı Hatırlatıcı Zamanlayıcısı (Tüm Sekmelerde Aktif)
  useEffect(() => {
    if (!state?.isAuthenticated) return;

    const checkReminders = async () => {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (lastTriggeredMinute.current === currentHHMM) return;

      const list = state.reminders || [];
      const due = list.find((r) => r.enabled && r.time === currentHHMM);
      if (!due) return;

      lastTriggeredMinute.current = currentHHMM;
      setActiveAlert(`${due.time} — ${due.title}`);

      // Yumuşak zil sesi
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
      } catch {}

      // Sistem / Service Worker bildirimi
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          const reg = await navigator.serviceWorker?.ready;
          if (reg) {
            await reg.showNotification(`Anne & Bebek (${due.category}) 🌸`, {
              body: `${due.time} - ${due.title}`,
              icon: "/anne-ve-bebek-app/icon-192.png",
              tag: `rem-${due.id}`,
            });
            return;
          }
        } catch {}
        new Notification(`Anne & Bebek 🌸`, { body: `${due.time} - ${due.title}` });
      }
    };

    const timer = setInterval(checkReminders, 10000);
    return () => clearInterval(timer);
  }, [state]);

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

  const waterPercent = Math.min(100, Math.round((state.mother.waterConsumedMl / state.mother.waterGoalMl) * 100));

  // Sıradaki aktif hatırlatıcıyı bul
  const nowHHMM = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
  const upcomingReminder = (state.reminders || [])
    .filter((r) => r.enabled && r.time >= nowHHMM)
    .sort((a, b) => a.time.localeCompare(b.time))[0];

  return (
    <div className="min-h-screen bg-transparent text-brand-ink dark:text-stone-100 transition-colors">
      {/* Cam Efektli Üst Bar */}
      <header className="px-5 pt-5 pb-4 bg-white/70 dark:bg-stone-900/70 backdrop-blur-2xl border-b border-white/60 dark:border-stone-800 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <span>Merhaba, {state.mother.name} Anne 🌸</span>
              {isSupabaseConfigured && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-brand-green/60 text-brand-greenDark text-[10px] font-semibold">
                  <Cloud className="w-3 h-3" /> Bulut
                </span>
              )}
            </p>
            <h1 className="text-lg font-bold tracking-tight mt-0.5">Anne & Bebek</h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowCaregiverModal(!showCaregiverModal)}
              title="Bakım Veren Yetkilendir"
              className="p-2.5 rounded-2xl bg-brand-beige/80 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:scale-105 transition"
            >
              <Users className="w-4 h-4" />
            </button>
            <button
              onClick={toggleDarkMode}
              title="Karanlık / Aydınlık Mod"
              className="p-2.5 rounded-2xl bg-brand-beige/80 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:scale-105 transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => updateState({ ...state, isAuthenticated: false })}
              title="Çıkış Yap"
              className="p-2.5 rounded-2xl bg-brand-beige/80 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-brand-pinkDark hover:scale-105 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Saati Gelen Hatırlatıcı Üst Uyarı Bandı */}
        {activeAlert && (
          <div className="mt-3 p-3 rounded-2xl bg-brand-pinkDark text-white text-xs font-bold flex items-center justify-between shadow-md animate-pulse">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 shrink-0" />
              <span>Hatırlatıcı Zamanı: {activeAlert}</span>
            </div>
            <button
              onClick={() => setActiveAlert(null)}
              className="px-2 py-0.5 rounded-lg bg-white/20 text-[11px]"
            >
              Tamam
            </button>
          </div>
        )}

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

        <div className="flex items-center gap-2 mt-3.5 overflow-x-auto no-scrollbar">
          {state.babies.map((baby) => (
            <button
              key={baby.id}
              onClick={() => updateState({ ...state, activeBabyId: baby.id })}
              className={`px-4 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
                baby.id === activeBaby?.id
                  ? "bg-brand-blueDark text-white shadow-sm"
                  : "bg-brand-blue/70 text-brand-blueDark"
              }`}
            >
              👶 {baby.name}
            </button>
          ))}
          <button
            onClick={() => setShowAddBaby(!showAddBaby)}
            className="px-3.5 py-1.5 rounded-2xl text-xs font-semibold bg-brand-beige dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Bebek Ekle
          </button>
        </div>

        {showAddBaby && (
          <form onSubmit={handleAddAnotherBaby} className="mt-3 p-3.5 rounded-2xl bg-brand-beige dark:bg-stone-800 space-y-2.5">
            <p className="text-xs font-bold">Yeni Bebek Profili Ekle</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Bebeğin adı"
                required
                value={newBabyName}
                onChange={(e) => setNewBabyName(e.target.value)}
                className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
              />
              <input
                type="date"
                required
                value={newBabyDate}
                onChange={(e) => setNewBabyDate(e.target.value)}
                className="rounded-xl px-3 py-2 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold">
              Kaydet
            </button>
          </form>
        )}
      </header>

      <main className="p-5 space-y-5">
        {activeTab === "home" && activeBaby && (
          <>
            {/* Estetik Bebek Karşılama Kartı */}
            <div className="p-5 rounded-4xl bg-gradient-to-br from-brand-blue via-white to-brand-pink border border-brand-beige shadow-soft relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <span className="px-3 py-1 rounded-full bg-white/90 text-brand-blueDark text-xs font-bold shadow-sm">
                    {daysOld} Günlük • {Math.floor(daysOld / 30)} Aylık
                  </span>
                  <h2 className="text-2xl font-bold mt-2.5 tracking-tight">{activeBaby.name}</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Lohusalık Süreci: <strong>{daysOld + 1}. Gün</strong>
                  </p>
                </div>
                <div className="h-16 w-16 rounded-3xl bg-white/90 flex items-center justify-center shadow-sm text-3xl">
                  👶
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-white/85 p-3 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
                    <Scale className="w-3.5 h-3.5 text-brand-blueDark" /> Güncel Kilo
                  </div>
                  <p className="text-base font-bold mt-1">{activeBaby.currentWeight} kg</p>
                </div>
                <div className="bg-white/85 p-3 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500">
                    <Sparkles className="w-3.5 h-3.5 text-brand-pinkDark" /> Güncel Boy
                  </div>
                  <p className="text-base font-bold mt-1">{activeBaby.currentHeight} cm</p>
                </div>
              </div>
            </div>

            {/* Sıradaki Hatırlatıcı Özet Şeridi */}
            {upcomingReminder && (
              <div
                onClick={() => setActiveTab("reminders")}
                className="p-3.5 rounded-3xl bg-white border border-brand-beige shadow-soft flex items-center justify-between cursor-pointer active:scale-[0.99] transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-2xl bg-brand-pink text-brand-pinkDark">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 font-medium">Sıradaki Hatırlatıcı</p>
                    <p className="text-xs font-bold">{upcomingReminder.title}</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-xl bg-brand-pink text-brand-pinkDark font-mono text-xs font-bold">
                  {upcomingReminder.time}
                </span>
              </div>
            )}

            {/* Canlı Emzirme ve Uyku Kronometresi */}
            <LiveTimerCard
              onSaveFeeding={(side, mins) => addQuickFeeding(side, `${mins} dk`)}
              onSaveSleep={(mins) => addQuickSleep("Gündüz", mins)}
            />

            {/* Günlük Özet İstatistikleri */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2.5 px-1">
                Bugünün Özeti
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-white p-3.5 rounded-3xl border border-brand-beige shadow-soft">
                  <div className="w-8 h-8 rounded-2xl bg-brand-pink flex items-center justify-center mb-2">
                    <Utensils className="w-4 h-4 text-brand-pinkDark" />
                  </div>
                  <p className="text-lg font-bold">{babyFeedings.length}</p>
                  <p className="text-[11px] text-stone-500">Beslenme</p>
                </div>
                <div className="bg-white p-3.5 rounded-3xl border border-brand-beige shadow-soft">
                  <div className="w-8 h-8 rounded-2xl bg-brand-blue flex items-center justify-center mb-2">
                    <Moon className="w-4 h-4 text-brand-blueDark" />
                  </div>
                  <p className="text-lg font-bold">
                    {Math.floor(totalSleepMinutes / 60)}s {totalSleepMinutes % 60}d
                  </p>
                  <p className="text-[11px] text-stone-500">Uyku</p>
                </div>
                <div className="bg-white p-3.5 rounded-3xl border border-brand-beige shadow-soft">
                  <div className="w-8 h-8 rounded-2xl bg-brand-green flex items-center justify-center mb-2">
                    <Baby className="w-4 h-4 text-brand-greenDark" />
                  </div>
                  <p className="text-lg font-bold">{babyDiapers.length}</p>
                  <p className="text-[11px] text-stone-500">Bez</p>
                </div>
              </div>
            </div>

            {/* Tek Dokunuşla Hızlı Kayıt */}
            <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
              <h3 className="text-sm font-bold">Tek Dokunuşla Hızlı Kayıt</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => addQuickFeeding("Anne Sütü (Sol)", "15 dk")}
                  className="p-3 rounded-2xl bg-brand-pink text-brand-pinkDark text-xs font-bold text-left hover:opacity-90 active:scale-[0.98] transition"
                >
                  + Sol Meme (15 dk)
                </button>
                <button
                  onClick={() => addQuickFeeding("Anne Sütü (Sağ)", "15 dk")}
                  className="p-3 rounded-2xl bg-brand-pink text-brand-pinkDark text-xs font-bold text-left hover:opacity-90 active:scale-[0.98] transition"
                >
                  + Sağ Meme (15 dk)
                </button>
                <button
                  onClick={() => addQuickSleep("Gündüz", 45)}
                  className="p-3 rounded-2xl bg-brand-blue text-brand-blueDark text-xs font-bold text-left hover:opacity-90 active:scale-[0.98] transition"
                >
                  + 45 dk Uyku Ekle
                </button>
                <button
                  onClick={() => addQuickDiaper("Islak")}
                  className="p-3 rounded-2xl bg-brand-green text-brand-greenDark text-xs font-bold text-left hover:opacity-90 active:scale-[0.98] transition"
                >
                  + Islak Bez Değişimi
                </button>
              </div>
            </div>

            {/* Doktor Randevu Notları ve Anı Günlüğü */}
            <MemoriesAndDoctorCard state={state} activeBaby={activeBaby} updateState={updateState} />

            {/* Annenin Bugünkü Durumu */}
            <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Annenin Bugünkü Durumu</h3>
                <span className="px-2.5 py-1 rounded-full bg-brand-pink text-brand-pinkDark text-xs font-bold">
                  {state.mother.mood}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-brand-blue/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Droplets className="w-5 h-5 text-brand-blueDark" />
                    <div>
                      <p className="text-xs font-semibold">Günlük Su Hedefi (%{waterPercent})</p>
                      <p className="text-sm font-bold text-brand-blueDark">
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
                    className="px-3.5 py-2 rounded-xl bg-brand-blueDark text-white text-xs font-bold shadow-sm active:scale-95 transition"
                  >
                    +250 ml
                  </button>
                </div>
                <div className="w-full h-2 rounded-full bg-white/70 overflow-hidden">
                  <div
                    className="h-full bg-brand-blueDark rounded-full transition-all duration-300"
                    style={{ width: `${waterPercent}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-brand-beige flex items-center gap-3">
                <CalendarHeart className="w-5 h-5 text-brand-pinkDark shrink-0" />
                <div>
                  <p className="text-xs font-bold">T.C. Sağlık Bakanlığı Aşı Takvimi</p>
                  <p className="text-[11px] text-stone-600">
                    Tüm aşıları görmek ve işaretlemek için <strong>Bebek &gt; Aşılar</strong> sekmesine geçin.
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

        {activeTab === "reminders" && (
          <RemindersModule state={state} updateState={updateState} />
        )}

        {activeTab === "reports" && activeBaby && (
          <ReportsModule state={state} activeBaby={activeBaby} onResetAll={resetAllData} />
        )}
      </main>

      {/* Cam Efektli Alt Navigasyon Çubuğu */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/70 dark:bg-stone-900/70 backdrop-blur-2xl border-t border-white/60 dark:border-stone-800 px-3 py-2 flex items-center justify-around z-30">
        {[
          { id: "home", label: "Özet", icon: Home, activeColor: "text-brand-pinkDark bg-brand-pink/50" },
          { id: "baby", label: "Bebek", icon: Baby, activeColor: "text-brand-blueDark bg-brand-blue/50" },
          { id: "mother", label: "Anne", icon: Heart, activeColor: "text-brand-pinkDark bg-brand-pink/50" },
          { id: "reminders", label: "Hatırlatıcı", icon: Bell, activeColor: "text-brand-pinkDark bg-brand-pink/50" },
          { id: "reports", label: "Raporlar", icon: BarChart3, activeColor: "text-brand-pinkDark bg-brand-pink/50" },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as typeof activeTab)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl text-[11px] font-bold transition ${
                isActive ? item.activeColor : "text-stone-400 hover:text-stone-600"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
