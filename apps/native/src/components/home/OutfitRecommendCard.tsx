import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';

interface Props {
  title: string;
  imageUrl?: string;
  loading?: boolean;
  onPress?: () => void;
}

/**
 * 시안 2 — 코디 추천 카드 (그리드 1칸)
 */
export function OutfitRecommendCard({ title, imageUrl, loading, onPress }: Props) {
  return (
    <Pressable onPress={onPress} disabled={loading} className="flex-1">
      <View className="bg-surface-alt rounded-2xl aspect-[3/4] overflow-hidden mb-2">
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={{ flex: 1 }} contentFit="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            {loading ? <ActivityIndicator /> : <Text className="text-3xl">👔</Text>}
          </View>
        )}
      </View>
      <Text className="text-sm text-text-primary font-medium" numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}
