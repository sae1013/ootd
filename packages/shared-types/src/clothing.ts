export type Category = 'TOP' | 'BOTTOM' | 'OUTER' | 'SHOES' | 'BAG' | 'ACCESSORY';
export type Season = 'SS' | 'FW' | 'ALL';

export interface ClothingItem {
  id: string;
  userId: string;
  imageUrl: string;
  name: string;
  category: Category;
  subCategory?: string | null;
  color?: string | null;
  season: Season;
  moodTags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClothingInput {
  imageKey: string;
  name?: string;
  category?: Category;
  subCategory?: string;
  color?: string;
  season?: Season;
  moodTags?: string[];
}

export interface CreateUploadUrlInput {
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
}

export interface PresignedUpload {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresIn: number;
}
