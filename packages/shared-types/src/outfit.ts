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
  generatedImageUrl?: string;
}
