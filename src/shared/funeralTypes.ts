export const COFFIN_MATERIALS = [
  'pine',
  'oak',
  'cardboard',
  'carpet',
  'black_bag',
  'glass',
] as const;
export type CoffinMaterial = (typeof COFFIN_MATERIALS)[number];

export interface CoffinOptionMeta {
  id: CoffinMaterial;
  label: string;
  subtitle: string;
  price: number;
}

export const COFFIN_CATALOG: Record<CoffinMaterial, CoffinOptionMeta> = {
  pine: {
    id: 'pine',
    label: 'Сосна',
    subtitle: 'Класичний обрізний масив із базовою оббивкою',
    price: 4500,
  },
  oak: {
    id: 'oak',
    label: 'Дуб',
    subtitle: 'Морений дуб, латунна фурнітура та оксамит',
    price: 14000,
  },
  cardboard: {
    id: 'cardboard',
    label: 'Картонна коробка з-під холодильника',
    subtitle: 'Еко-мінімалізм «LG / Samsung», двошаровий гофрокартон',
    price: 250,
  },
  carpet: {
    id: 'carpet',
    label: 'Перський килим зі стіни',
    subtitle: 'Ретро-рулон 1987 року, три автентичні молі в подарунок',
    price: 1200,
  },
  black_bag: {
    id: 'black_bag',
    label: 'Чорний пакет «Максі-Люкс» 240 л',
    subtitle: 'Надміцний поліетилен із завʼязками — без зайвого пафосу',
    price: 85,
  },
  glass: {
    id: 'glass',
    label: 'Скляний саркофаг з RGB-підсвіткою',
    subtitle: 'Загартоване скло, 144 Гц, щоб заздрили на сусідній алеї',
    price: 28500,
  },
};

export const EXTRA_OPTION_KEYS = [
  'orchestra',
  'winterDigging',
  'mourners',
  'soberDiggers',
  'vipPlot',
  'catering',
] as const;
export type ExtraOptionKey = (typeof EXTRA_OPTION_KEYS)[number];

export interface ExtraOptionMeta {
  key: ExtraOptionKey;
  label: string;
  subtitle: string;
  price: number;
  tone?: 'default' | 'amber';
}

export const EXTRA_OPTIONS_CATALOG: ExtraOptionMeta[] = [
  {
    key: 'orchestra',
    label: 'Наявність оркестру',
    subtitle: 'Духовий квартет із сумним тромбоном та хітами 90-х у мінорі',
    price: 5500,
  },
  {
    key: 'winterDigging',
    label: 'Копати взимку',
    subtitle: 'Націнка за мерзлу землю, лом і три терміни ненормативної лексики',
    price: 3800,
    tone: 'amber',
  },
  {
    key: 'mourners',
    label: 'Професійні плакальниці',
    subtitle: 'Три актриси з криком «На кого ж ти нас покинув?!» (навіть не знайомі)',
    price: 1800,
  },
  {
    key: 'soberDiggers',
    label: 'Твереза бригада копачів',
    subtitle: 'Яма строго за рівнем, без перекурів і філософських бесід о 8-й ранку',
    price: 950,
  },
  {
    key: 'vipPlot',
    label: 'Елітне місце біля центральної алеї',
    subtitle: 'Перша лінія від входу — щоб знайомі точно не пройшли повз',
    price: 4200,
  },
  {
    key: 'catering',
    label: 'Поминки з тамадою та олівʼє',
    subtitle: 'Три тости «за упокій», а далі — хто скільки витримає',
    price: 2900,
  },
];

export const PRICING_RULES = {
  BASE_DIGGING_COST: 2200,
  ORCHESTRA_COST: 5500,
  WINTER_SURCHARGE: 3800,
  MOURNERS_COST: 1800,
  SOBER_DIGGERS_COST: 950,
  VIP_PLOT_COST: 4200,
  CATERING_COST: 2900,
  AGE_DISCOUNT_THRESHOLD: 70,
  AGE_DISCOUNT_RATE: 0.1,
  WHOLESALE_MIN_QUANTITY: 2,
  WHOLESALE_DISCOUNT_RATE: 0.15,
  MIN_AGE: 18,
  MAX_AGE: 100,
  MIN_QUANTITY: 1,
  MAX_QUANTITY: 10,
} as const;

export interface FuneralClientPerson {
  name: string;
  age: number;
}

export interface CalculateFuneralInput {
  clients: FuneralClientPerson[];
  coffinMaterial: CoffinMaterial;
  hasOrchestra: boolean;
  winterDigging: boolean;
  selectedExtras: ExtraOptionKey[];
  quantity: number;
}

export interface ClientFieldError {
  name?: string;
  age?: string;
}

export interface ValidationErrors {
  clientName?: string;
  age?: string;
  coffinMaterial?: string;
  quantity?: string;
  clients?: Record<number, ClientFieldError>;
  general?: string;
}

export interface FuneralEstimateLineItem {
  key: string;
  label: string;
  amount: number;
  tone?: 'default' | 'amber';
}

export interface FuneralEstimateBreakdown {
  coffinUnitCost: number;
  diggingUnitCost: number;
  orchestraUnitCost: number;
  winterUnitSurcharge: number;
  extraItems: FuneralEstimateLineItem[];
  unitSubtotal: number;
  quantity: number;
  grossSubtotal: number;
  wholesaleDiscountAmount: number;
  ageDiscountAmount: number;
  eligibleAgeClientsCount: number;
  totalDiscountAmount: number;
  discountReason: string;
  totalCost: number;
  receiptNote: string;
}

export interface FuneralOrderRecord {
  id: number;
  clientName: string;
  clientAge: number;
  clients: FuneralClientPerson[];
  coffinMaterial: CoffinMaterial;
  hasOrchestra: boolean;
  winterDigging: boolean;
  selectedExtras: ExtraOptionKey[];
  quantity: number;
  coffinCost: number;
  optionsCost: number;
  discountAmount: number;
  discountReason: string;
  totalCost: number;
  receiptNote: string;
  createdAt: string;
}

export interface FuneralOrderWithBreakdown extends FuneralOrderRecord {
  breakdown: FuneralEstimateBreakdown;
}

export interface FuneralApiResponse {
  receipt?: FuneralOrderWithBreakdown;
  orders: FuneralOrderRecord[];
  stats: {
    totalOrdersCount: number;
    averageCheck: number;
  };
}
