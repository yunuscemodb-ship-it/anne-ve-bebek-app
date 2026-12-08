export type SoundOptionId = "chime" | "lullaby" | "water" | "bell" | "silent";

export interface SoundOption {
  id: SoundOptionId;
  label: string;
  emoji: string;
}

export const SOUND_OPTIONS: SoundOption[] = [
  { id: "chime", label: "Yumuşak Zil (Varsayılan)", emoji: "🔔" },
  { id: "lullaby", label: "Ninni Melodisi", emoji: "🎶" },
  { id: "water", label: "Su Damlası", emoji: "💧" },
  { id: "bell", label: "Neşeli Çan", emoji: "✨" },
  { id: "silent", label: "Sessiz (Sadece Bildirim)", emoji: "🔕" },
];

export function playNotificationSound(soundId?: string) {
  const selected = (soundId as SoundOptionId) || "chime";
  if (selected === "silent" || typeof window === "undefined") return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number, type: OscillatorType = "sine", peakGain = 0.16) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (selected === "chime") {
      // Yumuşak iki notalı zil (D5 -> A5)
      playTone(587.33, 0, 0.45, "sine", 0.16);
      playTone(880.0, 0.18, 0.65, "sine", 0.14);
    } else if (selected === "lullaby") {
      // Sakinleştirici 3 notalı ninni (C5 -> E5 -> G5)
      playTone(523.25, 0, 0.4, "triangle", 0.14);
      playTone(659.25, 0.28, 0.4, "triangle", 0.14);
      playTone(783.99, 0.56, 0.75, "triangle", 0.12);
    } else if (selected === "water") {
      // Su damlası efekti
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1150, now + 0.22);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (selected === "bell") {
      // Neşeli kristal çan (E5 -> G#5 -> B5 -> E6)
      playTone(659.25, 0, 0.25, "sine", 0.13);
      playTone(830.61, 0.12, 0.25, "sine", 0.13);
      playTone(987.77, 0.24, 0.25, "sine", 0.13);
      playTone(1318.51, 0.36, 0.6, "sine", 0.11);
    }
  } catch {
    // Tarayıcı ses politikası engellerse sessiz geç
  }
}
