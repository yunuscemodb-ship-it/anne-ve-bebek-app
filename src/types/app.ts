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
  headCircumference?: string;
}

export interface MotherProfile {
  name: string;
  email: string;
  waterGoalMl: number;
  waterConsumedMl: number;
  mood: string;
  sleepHours: number;
  painLevel?: number;
  pumpedMilkMl?: number;
}

export interface FeedingLog {
  id: string;
  babyId: string;
  type: "Anne Sütü (Sağ)" | "Anne Sütü (Sol)" | "Biberon Mama" | "Ek Gıda" | string;
  amountOrDuration: string;
  time: string;
}

export interface SleepLog {
  id: string;
  babyId: string;
  period: "Gündüz" | "Gece" | string;
  durationMinutes: number;
  time: string;
}

export interface DiaperLog {
  id: string;
  babyId: string;
  type: "Islak" | "Kirli" | "İkisi Birden" | string;
  time: string;
}

export interface GrowthLog {
  id: string;
  babyId: string;
  date: string;
  weight?: number;
  height?: number;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
}

export interface MilestoneLog {
  id: string;
  babyId: string;
  title?: string;
  note?: string;
  date: string;
  [key: string]: any;
}

export interface MedicationLog {
  id: string;
  babyId: string;
  name: string;
  dosage?: string;
  dose?: string;
  time?: string;
  date?: string;
  [key: string]: any;
}

export interface DoctorNote {
  id: string;
  babyId: string;
  date: string;
  doctorName: string;
  questions: string;
  notes: string;
}

export interface MemoryItem {
  id: string;
  babyId: string;
  date: string;
  title: string;
  note: string;
  emoji: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  time: string;
  category: "Bebek" | "Anne" | "İlaç & Vitamin" | string;
  enabled: boolean;
}

export interface AppState {
  isAuthenticated: boolean;
  mother: MotherProfile;
  babies: BabyProfile[];
  activeBabyId: string;
  feedings: FeedingLog[];
  sleeps: SleepLog[];
  diapers: DiaperLog[];
  completedVaccines: Record<string, string[]>;
  growthLogs: GrowthLog[];
  milestones: MilestoneLog[];
  medications: MedicationLog[];
  doctorNotes?: DoctorNote[];
  memories?: MemoryItem[];
  reminders?: ReminderItem[];
  notificationSound?: string;
}
