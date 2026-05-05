import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { useOutfits } from '@/hooks/useOutfits';
import { Outfit } from '@/types/outfit';

/**
 * 코디 — 저장된 모든 코디 그리드
 */
export default function Outfits() {
  const { data: outfits, isLoading } = useOutfits();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row items-center justify-between px-6 py-4">
        <Text className="text-2xl font-bold text-text-primary">내 코디</Text>
        <Text className="text-sm text-text-secondary">
          {outfits?.length ? `${outfits.length}개` : ''}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="px-6 pb-8">
        {isLoading ? (
          <Text className="text-text-secondary mt-6 text-center">불러오는 중…</Text>
        ) : !outfits || outfits.length === 0 ? (
          <View className="mt-20 items-center">
            <Text className="text-6xl mb-3">👗</Text>
            <Text className="text-text-secondary text-center">
              저장된 코디가 없어요.{'\n'}홈 화면에서 코디를 만들어보세요.
            </Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap" style={{ marginHorizontal: -6 }}>
            {outfits.map((o) => (
              <OutfitGridCard key={o.id} outfit={o} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function OutfitGridCard({ outfit }: { outfit: Outfit }) {
  return (
    <Pressable
      onPress={() => router.push(`/outfit/${outfit.id}`)}
      className="w-1/2"
      style={{ paddingHorizontal: 6, paddingVertical: 6 }}
    >
      <View className="bg-surface-alt rounded-2xl aspect-[3/4] overflow-hidden mb-2">
        {outfit.generatedImageUrl ? (
          <Image
            source={{ uri: outfit.generatedImageUrl }}
            style={{ flex: 1 }}
            contentFit="cover"
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-3xl">👔</Text>
          </View>
        )}
      </View>
      <Text className="text-sm text-text-primary font-medium" numberOfLines={1}>
        {outfit.title}
      </Text>
      {outfit.contextTags?.[0] && (
        <Text className="text-xs text-text-secondary mt-0.5" numberOfLines={1}>
          #{outfit.contextTags.slice(0, 2).join(' #')}
        </Text>
      )}
    </Pressable>
  );
}
