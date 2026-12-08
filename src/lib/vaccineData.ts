export interface VaccineItem {
  id: string;
  monthLabel: string;
  monthNumber: number;
  name: string;
  description: string;
}

export const TURKEY_VACCINE_SCHEDULE: VaccineItem[] = [
  {
    id: "hep-b-1",
    monthLabel: "Doğumda (İlk 72 Saat)",
    monthNumber: 0,
    name: "Hepatit B (1. Doz)",
    description: "Hepatit B virüsüne karşı doğumdan hemen sonra uygulanan ilk koruyucu doz.",
  },
  {
    id: "hep-b-2",
    monthLabel: "1. Ayın Sonu",
    monthNumber: 1,
    name: "Hepatit B (2. Doz)",
    description: "Bağışıklık yanıtını güçlendirmek için 1. ay sonunda uygulanır.",
  },
  {
    id: "bcg-1",
    monthLabel: "2. Ayın Sonu",
    monthNumber: 2,
    name: "BCG (Verem Aşısı)",
    description: "Tüberküloza karşı koruma sağlar; sol omuzdan uygulanır.",
  },
  {
    id: "karma-1",
    monthLabel: "2. Ayın Sonu",
    monthNumber: 2,
    name: "DaBT-İPA-Hib (5'li Karma - 1. Doz)",
    description: "Difteri, Boğmaca, Tetanos, Çocuk Felci ve Menenjit etkenlerine karşı korur.",
  },
  {
    id: "kpa-1",
    monthLabel: "2. Ayın Sonu",
    monthNumber: 2,
    name: "KPA (Konjuge Pnömokok - 1. Doz)",
    description: "Zatürre ve orta kulak iltihabı etkeni pnömokok bakterilerine karşı korur.",
  },
  {
    id: "karma-2",
    monthLabel: "4. Ayın Sonu",
    monthNumber: 4,
    name: "DaBT-İPA-Hib (5'li Karma - 2. Doz)",
    description: "5'li karma aşının ikinci pekiştirme dozu.",
  },
  {
    id: "kpa-2",
    monthLabel: "4. Ayın Sonu",
    monthNumber: 4,
    name: "KPA (Konjuge Pnömokok - 2. Doz)",
    description: "Pnömokok aşısının ikinci dozu.",
  },
  {
    id: "hep-b-3",
    monthLabel: "6. Ayın Sonu",
    monthNumber: 6,
    name: "Hepatit B (3. Doz) & DaBT-İPA-Hib (3. Doz) & OPA (1. Doz)",
    description: "6. ay sonunda uygulanan temel bağışıklama dozları.",
  },
  {
    id: "kkk-ek",
    monthLabel: "9. Ayın Sonu",
    monthNumber: 9,
    name: "KKK (Kızamık, Kızamıkçık, Kabakulak - Ek Doz)",
    description: "Salgın riskine karşı bebekleri erken korumak için uygulanan ek doz.",
  },
  {
    id: "12-ay",
    monthLabel: "12. Ayın Sonu",
    monthNumber: 12,
    name: "KPA (Pekiştirme), KKK (1. Doz) & Suçiçeği",
    description: "1 yaş kontrolünde uygulanan temel koruyucu aşılar.",
  },
];
