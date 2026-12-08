"use client";

import React, { useState } from "react";
import { Baby, Heart, Sparkles, ShieldCheck } from "lucide-react";
import { BabyProfile, MotherProfile } from "@/types/app";

interface AuthScreenProps {
  onComplete: (mother: MotherProfile, baby: BabyProfile) => void;
}

export default function AuthScreen({ onComplete }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [motherName, setMotherName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [babyName, setBabyName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthWeek, setBirthWeek] = useState("39");
  const [birthType, setBirthType] = useState("Normal Doğum");
  const [birthWeight, setBirthWeight] = useState("3.25");
  const [birthHeight, setBirthHeight] = useState("50");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mother: MotherProfile = {
      name: motherName || "Elif",
      email: email || "anne@ornek.com",
      waterGoalMl: 2500,
      waterConsumedMl: 1000,
      mood: "Mutlu",
      sleepHours: 6,
    };

    const baby: BabyProfile = {
      id: crypto.randomUUID(),
      name: babyName || "Can",
      birthDate: birthDate || new Date().toISOString().split("T")[0],
      birthWeek: birthWeek || "39",
      birthType,
      birthWeight: birthWeight || "3.25",
      birthHeight: birthHeight || "50",
      currentWeight: birthWeight || "3.25",
      currentHeight: birthHeight || "50",
    };

    onComplete(mother, baby);
  };

  return (
    <div className="min-h-screen bg-brand-cream px-5 py-8 flex flex-col justify-between">
      <div>
        {/* Üst Karşılama Rozeti */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="h-12 w-12 rounded-2xl bg-brand-pink flex items-center justify-center text-brand-pinkDark shadow-sm">
            <Heart className="w-6 h-6 fill-current" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center text-brand-ink">
          Anne & Bebek
        </h1>
        <p className="text-sm text-center text-stone-500 mt-1">
          Bebeğinizin gelişimi ve lohusalık süreciniz için güvenli yol arkadaşınız
        </p>

        {/* Giriş / Kayıt Geçiş Sekmesi */}
        <div className="grid grid-cols-2 bg-brand-beige p-1 rounded-2xl mt-6">
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`py-2.5 text-sm font-semibold rounded-xl transition ${
              !isLogin
                ? "bg-white text-brand-ink shadow-sm"
                : "text-stone-500"
            }`}
          >
            Yeni Kayıt
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`py-2.5 text-sm font-semibold rounded-xl transition ${
              isLogin
                ? "bg-white text-brand-ink shadow-sm"
                : "text-stone-500"
            }`}
          >
            Giriş Yap
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Anne Bilgileri Kartı */}
          <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
            <div className="flex items-center gap-2 text-brand-pinkDark font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Anne Bilgileri</span>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Anne Adı
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Zeynep"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-pinkDark"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                E-posta Adresi
              </label>
              <input
                type="email"
                required
                placeholder="ornek@eposta.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-pinkDark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Şifre
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-pinkDark"
              />
            </div>
          </div>

          {/* Bebek Bilgileri Kartı (Sadece Kayıtta) */}
          {!isLogin && (
            <div className="bg-white p-4 rounded-3xl border border-brand-beige shadow-soft space-y-3">
              <div className="flex items-center gap-2 text-brand-blueDark font-semibold text-sm">
                <Baby className="w-4 h-4" />
                <span>Bebeğin Doğum Bilgileri</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Bebeğin Adı
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Demir"
                    value={babyName}
                    onChange={(e) => setBabyName(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm focus:outline-none focus:border-brand-blueDark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Doğum Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm focus:outline-none focus:border-brand-blueDark"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Doğum Haftası
                  </label>
                  <input
                    type="number"
                    min="24"
                    max="43"
                    value={birthWeek}
                    onChange={(e) => setBirthWeek(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Doğum Şekli (İsteğe Bağlı)
                  </label>
                  <select
                    value={birthType}
                    onChange={(e) => setBirthType(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm"
                  >
                    <option value="Normal Doğum">Normal Doğum</option>
                    <option value="Sezaryen">Sezaryen</option>
                    <option value="Belirtmek İstemiyorum">Belirtmek İstemiyorum</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Doğum Kilosu (kg)
                  </label>
                  <input
                    type="text"
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Doğum Boyu (cm)
                  </label>
                  <input
                    type="text"
                    value={birthHeight}
                    onChange={(e) => setBirthHeight(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-brand-pinkDark text-white font-semibold text-sm shadow-md hover:opacity-95 active:scale-[0.99] transition"
          >
            {isLogin ? "Güvenle Giriş Yap" : "Hesabı Oluştur ve Başla"}
          </button>
        </form>
      </div>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-400">
        <ShieldCheck className="w-4 h-4 text-brand-greenDark" />
        <span>KVKK uyumlu • Sağlık verileriniz yalnızca size özeldir</span>
      </div>
    </div>
  );
}
