import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';

interface Props {
  id?: string;
  title: string;
  imageUrl?: string;
}

/**
 * 시안 2 — 코디 추천 카드 (그리드 1칸)
 */
export function OutfitRecommendCard({ id, title, imageUrl }: Props) {
  return (
    <Pressable
      onPress={() => id && router.push(`/outfit/${id}`)}
      className="flex-1"
    >
      <View className="bg-surface-alt rounded-2xl aspect-[3/4] overflow-hidden mb-2">
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={{ flex: 1 }} contentFit="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-3xl">👔</Text>
          </View>
        )}
      </View>
      <Text className="text-sm text-text-primary font-medium" numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}
