export interface BabyProfile {
  id: string;
  name: string;
  birthDate: string;
  birthWeek: string;
  birthType?: string;
  birthWeight: string;
  birthHeight: string;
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

export interface GrowthLog {
  id: string;
  babyId: string;
  date: string;
  weightKg: number;
  heightCm: number;
  headCm: number;
}

export interface MilestoneLog {
  id: string;
  babyId: string;
  category: "Motor" | "Sosyal" | "Dil" | "Bilişsel";
  title: string;
  note: string;
  date: string;
}

export interface MedicationLog {
  id: string;
  babyId: string;
  name: string;
  dosage: string;
  frequency: string;
  lastTaken: string;
}

export interface AppState {
  isAuthenticated: boolean;
  mother: MotherProfile;
  babies: BabyProfile[];
  activeBabyId: string;
  feedings: FeedingLog[];
  sleeps: SleepLog[];
  diapers: DiaperLog[];
  completedVaccines: Record<string, string[]>; // babyId -> vaccineIds
  growthLogs: GrowthLog[];
  milestones: MilestoneLog[];
  medications: MedicationLog[];
}
