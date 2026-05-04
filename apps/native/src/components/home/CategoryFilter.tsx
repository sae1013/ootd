import { Pressable, ScrollView, Text, View } from 'react-native';
import { CATEGORY_FILTERS } from '@/constants/categories';
import { Category } from '@/types/clothing';

interface Props {
  value: Category | 'ALL';
  onChange: (key: Category | 'ALL') => void;
}

const ICONS: Record<Category | 'ALL', string> = {
  ALL: '👚',
  TOP: '👕',
  BOTTOM: '👖',
  OUTER: '🧥',
  SHOES: '👟',
  BAG: '👜',
  ACCESSORY: '🧣',
};

export function CategoryFilter({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-4 gap-3"
    >
      {CATEGORY_FILTERS.map((f) => {
        const active = f.key === value;
        return (
          <Pressable
            key={f.key}
            onPress={() => onChange(f.key)}
            className="items-center"
          >
            <View
              className={`w-14 h-14 rounded-full items-center justify-center mb-1 ${
                active ? 'bg-primary' : 'bg-surface-alt'
              }`}
            >
              <Text className="text-2xl">{ICONS[f.key]}</Text>
            </View>
            <Text
              className={`text-xs ${
                active ? 'text-primary font-semibold' : 'text-text-secondary'
              }`}
            >
              {f.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
