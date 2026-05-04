import { Category } from '@/types/clothing';

export const CATEGORY_LABEL: Record<Category, string> = {
  TOP: '상의',
  BOTTOM: '하의',
  OUTER: '아우터',
  SHOES: '신발',
  BAG: '가방',
  ACCESSORY: '액세서리',
};

export const CATEGORY_FILTERS: { key: Category | 'ALL'; label: string }[] = [
  { key: 'ALL', label: '전체 보기' },
  { key: 'TOP', label: '상의' },
  { key: 'BOTTOM', label: '하의' },
  { key: 'OUTER', label: '아우터' },
  { key: 'SHOES', label: '신발' },
];
