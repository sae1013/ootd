import { Text, View } from 'react-native';
import { WeatherInfo } from '@/types/weather';

interface Props {
  styleName: string;
  weather: WeatherInfo;
}

/**
 * 시안 2 — "오늘의 추천 스타일" 카드
 * 다크 올리브 배경 + 흰 텍스트 + 우측 날씨 아이콘
 */
export function TodayStyleCard({ styleName, weather }: Props) {
  return (
    <View className="bg-primary rounded-3xl p-6 flex-row items-center justify-between">
      <View>
        <Text className="text-white/70 text-sm mb-2">✨ 오늘의 추천 스타일</Text>
        <Text className="text-white text-2xl font-semibold mb-1">
          {styleName}
        </Text>
        <Text className="text-white/70 text-sm">
          {weather.temperature}°C / {weather.condition}
        </Text>
      </View>
      <Text className="text-4xl">☀️</Text>
    </View>
  );
}
