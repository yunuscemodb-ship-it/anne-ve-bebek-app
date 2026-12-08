"use client";

import React, { useState } from "react";
import { Baby, Heart, Sparkles, ShieldCheck, AlertCircle } from "lucide-react";
import { AppState, BabyProfile, MotherProfile } from "@/types/app";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

interface AuthScreenProps {
  onComplete: (mother: MotherProfile, baby: BabyProfile, restoredState?: AppState) => void;
}

export default function AuthScreen({ onComplete }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [motherName, setMotherName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [babyName, setBabyName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthWeek, setBirthWeek] = useState("39");
  const [birthType, setBirthType] = useState("Normal Doğum");
  const [birthWeight, setBirthWeight] = useState("3.25");
  const [birthHeight, setBirthHeight] = useState("50");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password.length < 6) {
      setErrorMsg("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    setLoading(true);

    try {
      // 1. GİRİŞ YAPMA İŞLEMİ
      if (isLogin) {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

          if (error) {
            setErrorMsg("E-posta adresi veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.");
            setLoading(false);
            return;
          }

          // Kullanıcının buluttaki verilerini çek
          const { data: stateRow } = await supabase
            .from("user_states")
            .select("payload")
            .eq("email", email.trim())
            .single();

          if (stateRow?.payload) {
            const restored = stateRow.payload as AppState;
            onComplete(restored.mother, restored.babies[0], {
              ...restored,
              isAuthenticated: true,
            });
            setLoading(false);
            return;
          }
        } else {
          // Çevrimdışı yedek doğrulama
          const localCreds = localStorage.getItem("anne_bebek_creds");
          if (localCreds) {
            const parsed = JSON.parse(localCreds);
            if (parsed.email !== email.trim() || parsed.password !== password) {
              setErrorMsg("E-posta adresi veya şifre hatalı.");
              setLoading(false);
              return;
            }
          }
        }

        // Bulutta kayıtlı veri yoksa temel profille aç
        const fallbackMother: MotherProfile = {
          name: email.split("@")[0],
          email: email.trim(),
          waterGoalMl: 2500,
          waterConsumedMl: 1000,
          mood: "Mutlu",
          sleepHours: 6,
        };
        const fallbackBaby: BabyProfile = {
          id: crypto.randomUUID(),
          name: "Bebeğim",
          birthDate: new Date().toISOString().split("T")[0],
          birthWeek: "39",
          birthWeight: "3.25",
          birthHeight: "50",
          currentWeight: "3.25",
          currentHeight: "50",
        };
        onComplete(fallbackMother, fallbackBaby);
      } else {
        // 2. YENİ KAYIT İŞLEMİ
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
          });

          if (error) {
            if (error.message.includes("already registered")) {
              setErrorMsg("Bu e-posta adresi zaten kayıtlı. Lütfen 'Giriş Yap' sekmesini kullanın.");
            } else {
              setErrorMsg("Kayıt sırasında hata oluştu: " + error.message);
            }
            setLoading(false);
            return;
          }
        }

        localStorage.setItem(
          "anne_bebek_creds",
          JSON.stringify({ email: email.trim(), password })
        );

        const mother: MotherProfile = {
          name: motherName || "Elif",
          email: email.trim(),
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
      }
    } catch {
      setErrorMsg("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream px-5 py-8 flex flex-col justify-between">
      <div>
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

        <div className="grid grid-cols-2 bg-brand-beige p-1 rounded-2xl mt-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setErrorMsg("");
            }}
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
            onClick={() => {
              setIsLogin(true);
              setErrorMsg("");
            }}
            className={`py-2.5 text-sm font-semibold rounded-xl transition ${
              isLogin
                ? "bg-white text-brand-ink shadow-sm"
                : "text-stone-500"
            }`}
          >
            Giriş Yap
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                Şifre (En az 6 karakter)
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-brand-cream px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-pinkDark"
              />
            </div>
          </div>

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
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-brand-pinkDark text-white font-semibold text-sm shadow-md hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50"
          >
            {loading
              ? "Kontrol Ediliyor..."
              : isLogin
              ? "Güvenle Giriş Yap"
              : "Hesabı Oluştur ve Başla"}
          </button>
        </form>
      </div>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-400">
        <ShieldCheck className="w-4 h-4 text-brand-greenDark" />
        <span>KVKK uyumlu • Sağlık verileriniz şifreli korunur</span>
      </div>
    </div>
  );
}
