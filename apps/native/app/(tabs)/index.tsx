import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { TodayStyleCard } from '@/components/home/TodayStyleCard';
import { CategoryFilter } from '@/components/home/CategoryFilter';
import { OutfitRecommendCard } from '@/components/home/OutfitRecommendCard';
import { useWeather } from '@/hooks/useWeather';
import { useRecommend } from '@/hooks/useRecommend';
import { Category } from '@/types/clothing';

/**
 * 시안 2 — 홈 화면
 */
export default function Home() {
  const [category, setCategory] = useState<Category | 'ALL'>('ALL');
  const { data: weather } = useWeather();
  const { data: recommendations } = useRecommend(
    weather ? { weather, count: 3 } : null,
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-8">
        {/* 헤더 */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <Text className="text-2xl font-bold text-text-primary">오늘 뭐 입지</Text>
          <Text className="text-2xl">🔔</Text>
        </View>

        {/* 오늘의 추천 스타일 */}
        <View className="px-6">
          {weather && (
            <TodayStyleCard
              styleName={recommendations?.[0]?.title ?? '세미 캐주얼 룩'}
              weather={weather}
            />
          )}
        </View>

        {/* 카테고리 필터 */}
        <View className="mt-6">
          <CategoryFilter value={category} onChange={setCategory} />
        </View>

        {/* 코디 추천 */}
        <View className="mt-8 px-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-text-primary">코디 추천</Text>
            <Pressable>
              <Text className="text-sm text-text-secondary">더보기</Text>
            </Pressable>
          </View>

          <View className="flex-row gap-3">
            {(recommendations ?? [
              { title: '포근한 데일리 룩' },
              { title: '모던한 출근 룩' },
              { title: '캐주얼한 주말 룩' },
            ]).slice(0, 3).map((rec, i) => (
              <OutfitRecommendCard key={i} title={rec.title} />
            ))}
          </View>
        </View>

        {/* 옷장 관리하기 */}
        <Pressable
          onPress={() => router.push('/(tabs)/closet')}
          className="mx-6 mt-8 bg-surface rounded-2xl p-5 flex-row items-center justify-between"
        >
          <View className="flex-row items-center gap-3">
            <Text className="text-2xl">🪟</Text>
            <View>
              <Text className="text-base font-semibold text-text-primary">
                옷장 관리하기
              </Text>
              <Text className="text-xs text-text-secondary mt-1">
                내 옷을 등록하고 관리해보세요
              </Text>
            </View>
          </View>
          <Text className="text-text-muted">›</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
