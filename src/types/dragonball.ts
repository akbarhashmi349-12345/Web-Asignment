export type AuraStyle =
  | "base"
  | "saiyan"
  | "ssj2"
  | "ssj3"
  | "ssj4"
  | "god"
  | "blue"
  | "rose"
  | "ultra_instinct"
  | "ultra_ego"
  | "beast"
  | "legendary"
  | "golden"
  | "black"
  | "orange"
  | "destruction"
  | "kaioken"
  | "fusion"
  | "android"
  | "majin"
  | "namekian";

export interface PowerStats {
  strength: number;
  speed: number;
  kiControl: number;
  durability: number;
  technique: number;
}

export interface CharacterForm {
  id: string;
  characterId: number;
  name: string;
  ki: string;
  powerScore: number;
  multiplier: string;
  image: string;
  auraPrimary: string;
  auraSecondary: string;
  auraStyle: AuraStyle;
  blastName: string;
  description: string;
  abilities: string[];
  advantages: string[];
  drawbacks: string[];
  isBase: boolean;
  sortOrder: number;
}

export interface DBCharacter {
  id: number;
  slug: string;
  name: string;
  ki: string;
  maxKi: string;
  powerScore: number;
  race: string;
  gender: string;
  affiliation: string;
  originPlanet: string;
  description: string;
  image: string;
  abilities: string[];
  advantages: string[];
  drawbacks: string[];
  powerStats: PowerStats;
  source: "dragonball-api" | "canonical-expansion";
  forms: CharacterForm[];
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  message: string;
  characterId?: number | null;
  characterName?: string | null;
  formName?: string | null;
  modelUsed?: string | null;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: "Tournament" | "Lore" | "Transformation" | "Manga" | "System";
  date: string;
  readTime: string;
  summary: string;
  content: string;
  featuredCharacter: string;
  featuredForm: string;
  accentColor: string;
}
