export type Language = 'en' | 'ms' | 'zh' | 'ta';

export type EnvironmentWorld = 'home' | 'outdoor';

export type LocationZone =
  | 'Home Living Room'
  | 'Home Kitchen'
  | 'Home Bathroom'
  | 'Home Bedroom'
  | 'Taman Permainan'
  | 'Pasar Pagi'
  | "Atuk's Garden";

export type DexCategory = 'Home Essentials' | 'Taman & Nature' | 'Healthy Food';

export interface LocalizedContent {
  name: string;
  simpleFact: string;
  voiceScript: string;
}

export interface SafeCatalogItem {
  dexId: string;
  slug: string;
  world: EnvironmentWorld;
  defaultZone: LocationZone;
  category: DexCategory;
  emoji: string;
  accentBg: string;
  palette: [string, string, string];
  pixelGrid: string[]; // 12x12 2D pixel sprite map
  content: Record<Language, LocalizedContent>;
  parentPrompt: string;
}

export interface UnsafeTriggerItem {
  id: string;
  world: EnvironmentWorld;
  defaultZone: LocationZone;
  label: string;
  hazardCategory: string;
  emoji: string;
  kidTitle: Record<Language, string>;
  kidVoiceWarning: Record<Language, string>;
  redirectSuggestion: Record<Language, string>;
  redirectTargetDexId: string;
  parentLogNote: string;
}

export interface DiscoveredEntry {
  dexId: string;
  capturedAt: string;
  zone: LocationZone;
  world: EnvironmentWorld;
  photoDataUrl: string;
  pixelDataUrl: string;
  item: SafeCatalogItem;
  heardLanguages: Language[];
}

export interface SafetyAlarmLog {
  id: string;
  timestamp: string;
  zone: LocationZone;
  hazardCategory: string;
  note: string;
  bytesSaved: 0;
}
