export interface BabyProfile {
  id: string;
  name: string;
  birthDate: string;
  birthWeek: string;
  birthType?: string;
  birthWeight: string; // kg
  birthHeight: string; // cm
  currentWeight: string;
  currentHeight: string;
}

export interface MotherProfile {
  name: string;
  email: string;
  waterGoalMl: number;
  waterConsumedMl: number;
  mood: "Mutlu" | "Sakin" | "Yorgun" | "Kaygılı" | "Hassas";
  sleepHours: number;
}

export interface FeedingLog {
  id: string;
  babyId: string;
  type: "Anne Sütü (Sağ)" | "Anne Sütü (Sol)" | "Biberon Mama";
  amountOrDuration: string;
  time: string;
}

export interface SleepLog {
  id: string;
  babyId: string;
  period: "Gündüz" | "Gece";
  durationMinutes: number;
  time: string;
}

export interface DiaperLog {
  id: string;
  babyId: string;
  type: "Islak" | "Kirli" | "İkisi Birden";
  time: string;
}

export interface AppState {
  isAuthenticated: boolean;
  mother: MotherProfile;
  babies: BabyProfile[];
  activeBabyId: string;
  feedings: FeedingLog[];
  sleeps: SleepLog[];
  diapers: DiaperLog[];
}
