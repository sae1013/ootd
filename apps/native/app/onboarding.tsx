import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/common/Button';

/**
 * 시안 1 — 시작하기 화면
 */
export default function Onboarding() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-between p-6">
        <View className="flex-1 justify-center">
          {/* 시안의 추상 일러스트 영역 */}
          <View className="aspect-square bg-cream rounded-full opacity-40 -ml-20 mb-10" />
          <Text className="text-5xl font-bold text-text-primary leading-tight">
            오늘 뭐{'\n'}입지
          </Text>
          <Text className="text-base text-text-secondary mt-4">
            내 옷장 속 옷으로{'\n'}매일을 스타일링해보세요
          </Text>
        </View>

        <Button fullWidth onPress={() => router.replace('/(tabs)')}>
          시작하기
        </Button>
      </View>
    </SafeAreaView>
  );
}
