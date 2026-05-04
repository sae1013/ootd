import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { CategoryFilter } from '@/components/home/CategoryFilter';
import { useCloset } from '@/hooks/useCloset';
import { Category } from '@/types/clothing';

export default function Closet() {
  const [category, setCategory] = useState<Category | 'ALL'>('ALL');
  const { data: items, isLoading } = useCloset(
    category === 'ALL' ? undefined : category,
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-6 py-4">
        <Text className="text-2xl font-bold text-text-primary">옷장</Text>
      </View>

      <View className="mb-4">
        <CategoryFilter value={category} onChange={setCategory} />
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-text-secondary">불러오는 중...</Text>
        </View>
      ) : (
        <FlatList
          data={items ?? []}
          numColumns={3}
          keyExtractor={(it) => it.id}
          contentContainerClassName="px-4 gap-3"
          columnWrapperClassName="gap-3"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/item/${item.id}`)}
              className="flex-1 aspect-square bg-surface rounded-2xl overflow-hidden"
            >
              <Image source={{ uri: item.imageUrl }} style={{ flex: 1 }} contentFit="cover" />
            </Pressable>
          )}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-text-secondary">아직 등록된 옷이 없어요</Text>
              <Text className="text-text-muted text-sm mt-2">
                + 버튼을 눌러 옷을 추가해보세요
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
