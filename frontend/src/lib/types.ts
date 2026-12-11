import type { Category } from "./quest-schema";
import type { PlaceType } from "./place-schema";
import type { Rarity } from "./reward-schema";

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: Category;
  neighborhood: string;
  difficulty: number;
  xp: number;
  estimatedMinutes: number;
  deadline?: string | null;
  isNight: boolean;
  isActive: boolean;
  deletedAt?: string | null;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Completion {
  id: string;
  userId: string;
  quest: Quest | null;
  xp: number;
  createdAt: string;
}

export interface RankingEntry {
  userId: string;
  name: string;
  totalXp: number;
  completed: number;
}

export interface Place {
  id: string;
  name: string;
  description: string;
  type: PlaceType;
  neighborhood: string;
  address: string;
  rating: number;
  priceLevel: number;
  openLate: boolean;
  website?: string;
  imageUrl?: string;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: Rarity;
  requiredXp: number;
  requiredQuests: number;
  category?: Category | null;
  isSecret: boolean;
  availableUntil?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RewardProgress extends Reward {
  unlocked: boolean;
  progress: number;
  questsDone: number;
}

export interface MyRewards {
  items: RewardProgress[];
  totalXp: number;
  completed: number;
  unlocked: number;
}
