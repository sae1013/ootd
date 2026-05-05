import { ClothingItem } from './clothing';

export interface OutfitItem {
  clothingItem: ClothingItem;
  role?: string | null;
}

export interface Outfit {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  contextTags: string[];
  generatedImageUrl?: string | null;
  isBookmarked: boolean;
  wornAt?: string | null;
  scheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
  outfitItems: OutfitItem[];
}

export interface OutfitSuggestion {
  title: string;
  description: string;
  itemIds: string[];
  contextTags: string[];
}

export interface CreateOutfitInput {
  title: string;
  description?: string;
  itemIds: string[];
  contextTags?: string[];
  imageKey?: string;
}

export interface GeneratedOutfitImage {
  imageKey: string;
  imageUrl: string;
}

export type WeeklyGenerationStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';

export interface WeeklyGenerationJob {
  id: string;
  userId: string;
  status: WeeklyGenerationStatus;
  progress: number;
  total: number;
  error?: string | null;
  createdAt: string;
  updatedAt: string;
  finishedAt?: string | null;
}
