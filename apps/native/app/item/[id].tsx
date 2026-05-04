import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { Tag } from '@/components/common/Tag';
import { Button } from '@/components/common/Button';
import { useClothingItem } from '@/hooks/useCloset';
import { CATEGORY_LABEL } from '@/constants/categories';

/**
 * 시안 3 — 옷 상세
 */
export default function ItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: item, isLoading } = useClothingItem(id);

  if (isLoading || !item) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="text-text-secondary">불러오는 중...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* 헤더 */}
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable onPress={() => router.back()} className="p-2">
          <Text className="text-2xl">‹</Text>
        </Pressable>
        <Text className="text-xl">⋯</Text>
      </View>

      <ScrollView contentContainerClassName="pb-32">
        {/* 이미지 */}
        <View className="mx-4 bg-surface-alt rounded-3xl aspect-square overflow-hidden">
          <Image source={{ uri: item.imageUrl }} style={{ flex: 1 }} contentFit="contain" />
        </View>

        {/* 정보 */}
        <View className="px-6 mt-6">
          <Text className="text-2xl font-bold text-text-primary">{item.name}</Text>
          <Text className="text-sm text-text-secondary mt-1">
            {item.subCategory ?? CATEGORY_LABEL[item.category]} · {item.color ?? '-'} · {item.season}
          </Text>

          {/* 무드 태그 */}
          <View className="flex-row gap-2 mt-4 flex-wrap">
            {item.moodTags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </View>

          {/* 잘 어울리는 아이템 */}
          <View className="mt-8">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-semibold">잘 어울리는 아이템</Text>
              <Text className="text-sm text-text-secondary">더보기</Text>
            </View>
            <Text className="text-text-muted text-sm">
              (TODO) pgvector 또는 GPT 기반 매칭
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 하단 액션 */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-background flex-row gap-3">
        <Pressable className="flex-1 h-14 rounded-pill border border-border bg-surface items-center justify-center">
          <Text>옷장에 추가</Text>
        </Pressable>
        <View className="flex-1">
          <Button fullWidth>코디에 활용하기</Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
