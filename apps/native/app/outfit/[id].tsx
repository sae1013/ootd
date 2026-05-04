import { Pressable, ScrollView, Text, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { Tag } from '@/components/common/Tag';
import { Button } from '@/components/common/Button';
import { useOutfit, useWearOutfit } from '@/hooks/useOutfits';

/**
 * 시안 4 — 코디 상세
 */
export default function OutfitDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: outfit, isLoading } = useOutfit(id);
  const wear = useWearOutfit();

  if (isLoading || !outfit) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="text-text-secondary">불러오는 중...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Text className="text-2xl">‹</Text>
        </Pressable>
        <Text className="text-xl">⋯</Text>
      </View>

      <ScrollView contentContainerClassName="pb-32">
        <View className="px-6">
          <Text className="text-sm text-text-secondary">오늘의 추천 코디</Text>
          <Text className="text-2xl font-bold text-text-primary mt-1">
            {outfit.title}
          </Text>
          {outfit.description && (
            <Text className="text-text-secondary mt-2">{outfit.description}</Text>
          )}
        </View>

        {/* 코디 비주얼 */}
        <View className="mx-6 mt-6 bg-surface-alt rounded-3xl aspect-square overflow-hidden">
          {outfit.generatedImageUrl ? (
            <Image
              source={{ uri: outfit.generatedImageUrl }}
              style={{ flex: 1 }}
              contentFit="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-6xl">👗</Text>
            </View>
          )}
        </View>

        {/* 컨텍스트 태그 */}
        <View className="flex-row gap-2 mt-6 px-6 flex-wrap">
          {outfit.contextTags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </View>

        {/* 구성 아이템 */}
        <View className="mt-8 px-6">
          <Text className="text-lg font-semibold mb-3">구성 아이템</Text>
          <View className="flex-row flex-wrap gap-3">
            {outfit.outfitItems.map(({ clothingItem }) => (
              <View key={clothingItem.id} className="w-20">
                <View className="aspect-square bg-surface rounded-xl overflow-hidden">
                  <Image
                    source={{ uri: clothingItem.imageUrl }}
                    style={{ flex: 1 }}
                    contentFit="cover"
                  />
                </View>
                <Text className="text-xs text-text-secondary mt-1" numberOfLines={1}>
                  {clothingItem.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 p-4 bg-background flex-row gap-3">
        <View className="flex-1">
          <Button
            fullWidth
            loading={wear.isPending}
            onPress={async () => {
              await wear.mutateAsync(outfit.id);
              Alert.alert('기록 완료', '오늘 코디로 캘린더에 추가됐어요');
            }}
          >
            이 코디 입기
          </Button>
        </View>
        <Pressable className="w-14 h-14 rounded-full border border-border bg-surface items-center justify-center">
          <Text>🔖</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
