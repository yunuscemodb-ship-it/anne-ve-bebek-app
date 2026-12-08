"use client";

import React, { useState } from "react";
import { Bell, Plus, Trash2, Clock } from "lucide-react";

export interface ReminderItem {
  id: string;
  category: string;
  time: string;
  enabled: boolean;
}

const DEFAULT_REMINDERS: ReminderItem[] = [
  { id: "1", category: "Bebek Beslenme Kaydı", time: "09:00", enabled: true },
  { id: "2", category: "Vitamin ve İlaç Saati (D Vitamini)", time: "10:00", enabled: true },
  { id: "3", category: "Anne Su İçme Hatırlatıcısı", time: "11:30", enabled: true },
  { id: "4", category: "Bebek Uyku Takibi", time: "13:30", enabled: true },
  { id: "5", category: "Anne Öğün & Dinlenme Zamanı", time: "15:00", enabled: true },
  { id: "6", category: "Süt Sağma Hatırlatıcısı", time: "17:00", enabled: false },
  { id: "7", category: "Bebek Aşı & Doktor Kontrolü", time: "09:30", enabled: true },
];

const CATEGORIES = [
  "Bebek Aşı Zamanı",
  "Bebek Beslenme Kaydı",
  "Uyku Takibi",
  "Vitamin ve İlaç Saatleri",
  "Anne Su İçme Hatırlatıcısı",
  "Anne Öğün Hatırlatıcısı",
  "Doktor Kontrolü",
  "Anne Dinlenme Zamanı",
  "Süt Sağma Hatırlatıcısı",
];

export default function RemindersModule() {
  const [reminders, setReminders] = useState<ReminderItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("anne_bebek_reminders_v1");
      if (saved) return JSON.parse(saved);
    }
    return DEFAULT_REMINDERS;
  });

  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [selectedTime, setSelectedTime] = useState("10:00");

  const saveReminders = (list: ReminderItem[]) => {
    setReminders(list);
    localStorage.setItem("anne_bebek_reminders_v1", JSON.stringify(list));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    saveReminders([
      { id: crypto.randomUUID(), category: selectedCategory, time: selectedTime, enabled: true },
      ...reminders,
    ]);
  };

  const toggleItem = (id: string) => {
    saveReminders(reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteItem = (id: string) => {
    saveReminders(reminders.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-gradient-to-r from-brand-pink to-brand-blue border border-brand-beige">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-brand-pinkDark" />
          <div>
            <h3 className="text-sm font-bold">Akıllı Hatırlatıcı Sistemi</h3>
            <p className="text-xs text-stone-600">
              Günlük rutinlerinizi aksatmamak için kendi bildirim saatlerinizi belirleyin.
            </p>
          </div>
        </div>
      </div>

      {/* Yeni Hatırlatıcı Ekleme Formu */}
      <form onSubmit={handleAdd} className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
        <h4 className="text-xs font-bold text-stone-600">Yeni Hatırlatıcı Oluştur</h4>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2.5 text-xs"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="flex-1 rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brand-pinkDark text-white text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Ekle
          </button>
        </div>
      </form>

      {/* Aktif Hatırlatıcı Listesi */}
      <div className="space-y-2.5">
        {reminders.map((item) => (
          <div
            key={item.id}
            className="bg-white p-3.5 rounded-3xl border border-brand-beige flex items-center justify-between"
          >
            <div>
              <p className={`text-xs font-bold ${item.enabled ? "text-brand-ink" : "text-stone-400 line-through"}`}>
                {item.category}
              </p>
              <p className="text-[11px] text-brand-blueDark font-semibold flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" /> {item.time}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleItem(item.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition ${
                  item.enabled ? "bg-brand-green text-brand-greenDark" : "bg-stone-100 text-stone-400"
                }`}
              >
                {item.enabled ? "Açık" : "Kapalı"}
              </button>
              <button
                onClick={() => deleteItem(item.id)}
                className="p-1.5 text-stone-400 hover:text-rose-600"
                title="Sil"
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
