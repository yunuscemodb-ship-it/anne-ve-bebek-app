"use client";

import React, { useEffect, useState } from "react";
import { Bell, Plus, Trash2, Volume2, CheckCircle2, AlertTriangle, Send, Music } from "lucide-react";
import { AppState, ReminderItem } from "@/types/app";
import { playNotificationSound, SOUND_OPTIONS, SoundOptionId } from "@/lib/soundPlayer";

interface RemindersModuleProps {
  state?: AppState;
  updateState?: (newState: AppState) => void;
}

const DEFAULT_REMINDERS: ReminderItem[] = [
  { id: "rem-1", title: "Emzirme / Beslenme Kontrolü", time: "10:00", category: "Bebek", enabled: true },
  { id: "rem-2", title: "D Vitamini Damlası", time: "12:00", category: "İlaç & Vitamin", enabled: true },
  { id: "rem-3", title: "Anne Su İçme Hatırlatması", time: "15:00", category: "Anne", enabled: true },
  { id: "rem-4", title: "Gece Uyku Rutini & Bez Kontrolü", time: "21:30", category: "Bebek", enabled: true },
];

export default function RemindersModule({ state, updateState }: RemindersModuleProps) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("14:00");
  const [category, setCategory] = useState<"Bebek" | "Anne" | "İlaç & Vitamin">("Bebek");
  const [permission, setPermission] = useState<string>("default");
  const [swReady, setSwReady] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");

  const selectedSound = (state?.notificationSound as SoundOptionId) || "chime";

  const reminders = state?.reminders && state.reminders.length > 0
    ? state.reminders
    : DEFAULT_REMINDERS;

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }

    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/anne-ve-bebek-app/sw.js")
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }
  }, []);

  const saveReminders = (updatedList: ReminderItem[]) => {
    if (state && updateState) {
      updateState({
        ...state,
        reminders: updatedList,
      });
    }
  };

  const handleSelectSound = (soundId: SoundOptionId) => {
    playNotificationSound(soundId);
    if (state && updateState) {
      updateState({
        ...state,
        notificationSound: soundId,
      });
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setStatusBanner("Bu tarayıcı sistem bildirimlerini desteklemiyor.");
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      sendSystemNotification(
        "Bildirimler Aktif! 🌸",
        "Artık hatırlatıcı saati geldiğinde seçtiğiniz sesle bildirim gönderilecek."
      );
    }
  };

  const sendSystemNotification = async (notifTitle: string, notifBody: string) => {
    playNotificationSound(selectedSound);
    setStatusBanner(`🔔 ${notifTitle}: ${notifBody}`);

    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(notifTitle, {
          body: notifBody,
          icon: "/anne-ve-bebek-app/icon-192.png",
          badge: "/anne-ve-bebek-app/icon-192.png",
          tag: "anne-bebek-alert",
        });
        return;
      }
    } catch {}

    new Notification(notifTitle, { body: notifBody });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newItem: ReminderItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      time,
      category,
      enabled: true,
    };
    saveReminders([...reminders, newItem].sort((a, b) => a.time.localeCompare(b.time)));
    setTitle("");
  };

  const toggleItem = (id: string) => {
    saveReminders(
      reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const deleteItem = (id: string) => {
    saveReminders(reminders.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Başlık Kartı */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-brand-pink via-white to-brand-blue border border-brand-beige shadow-soft flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-white/90 text-brand-pinkDark shadow-sm">
          <Bell className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold">Akıllı Hatırlatıcı Sistemi</h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Bulut senkronizasyonlu, özelleştirilebilir sesli rutin takibi.
          </p>
        </div>
      </div>

      {/* Bildirim Sesi Seçimi */}
      <div className="p-4 rounded-3xl bg-white border border-brand-beige shadow-soft space-y-2.5">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-brand-pinkDark" />
          <h3 className="text-sm font-bold">Bildirim Sesi Seçin</h3>
        </div>
        <p className="text-[11px] text-stone-500">
          Dokunduğunuzda sesi önizleyebilir ve otomatik olarak kaydedebilirsiniz:
        </p>
        <div className="grid grid-cols-1 gap-2">
          {SOUND_OPTIONS.map((opt) => {
            const isSelected = selectedSound === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectSound(opt.id)}
                className={`p-3 rounded-2xl border text-left text-xs font-bold flex items-center justify-between transition ${
                  isSelected
                    ? "bg-brand-pink/60 border-brand-pinkDark text-brand-pinkDark shadow-sm"
                    : "bg-brand-cream border-stone-200 text-stone-700 hover:opacity-90"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="text-base">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </span>
                {isSelected && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-pinkDark text-white text-[10px]">
                    Seçili
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bildirim İzni & Test Paneli */}
      <div className="p-4 rounded-3xl bg-white border border-brand-beige shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold">
            {permission === "granted" ? (
              <span className="text-brand-greenDark flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Sistem Bildirimleri Açık {swReady && "• SW Aktif"}
              </span>
            ) : (
              <span className="text-amber-600 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Bildirim İzni Bekleniyor
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              sendSystemNotification(
                "Test Hatırlatıcısı 🌸",
                "Seçtiğiniz bildirim sesi ve uyarı sistemi aktif!"
              )
            }
            className="px-3 py-1.5 rounded-xl bg-brand-blue text-brand-blueDark text-xs font-bold flex items-center gap-1 hover:opacity-90 active:scale-95 transition"
          >
            <Send className="w-3.5 h-3.5" /> Test Et
          </button>
        </div>

        {permission !== "granted" && (
          <button
            type="button"
            onClick={requestNotificationPermission}
            className="w-full py-2.5 rounded-xl bg-brand-pinkDark text-white text-xs font-bold shadow-sm"
          >
            Telefon / Tarayıcı Bildirimlerine İzin Ver
          </button>
        )}

        {statusBanner && (
          <div className="p-3 rounded-2xl bg-brand-green/50 text-brand-greenDark text-xs font-semibold flex items-center gap-2">
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}
      </div>

      {/* Yeni Hatırlatıcı Ekle */}
      <form
        onSubmit={handleAdd}
        className="p-4 rounded-3xl bg-white border border-brand-beige shadow-soft space-y-3"
      >
        <h3 className="text-sm font-bold">Yeni Hatırlatıcı Ekle</h3>
        <input
          type="text"
          required
          placeholder="Örn: Demir damlası, Sağım saati, İlaç..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-xl px-3.5 py-2.5 text-xs bg-brand-cream border border-stone-200"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200 font-bold"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            className="rounded-xl px-3 py-2 text-xs bg-brand-cream border border-stone-200 font-semibold"
          >
            <option value="Bebek">👶 Bebek</option>
            <option value="Anne">🌸 Anne</option>
            <option value="İlaç & Vitamin">💊 İlaç & Vitamin</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-brand-pinkDark text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Hatırlatıcıyı Kaydet
        </button>
      </form>

      {/* Aktif Hatırlatıcı Listesi */}
      <div className="space-y-2.5">
        {reminders.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 rounded-3xl bg-white border border-brand-beige shadow-soft flex items-center justify-between transition ${
              !item.enabled ? "opacity-55" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="px-2.5 py-1.5 rounded-xl bg-brand-pink text-brand-pinkDark font-mono text-xs font-bold">
                {item.time}
              </div>
              <div>
                <p className="text-xs font-bold">{item.title}</p>
                <span className="text-[10px] text-stone-500 font-medium">{item.category}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`w-11 h-6 rounded-full p-0.5 transition ${
                  item.enabled ? "bg-brand-greenDark" : "bg-stone-300 dark:bg-stone-700"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    item.enabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => deleteItem(item.id)}
                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
