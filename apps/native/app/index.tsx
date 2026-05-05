import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useUserStore } from '@/store/userStore';

/**
 * 진입점:
 * - hydrate 완료 전: 스플래시 (깜빡임 방지)
 * - 토큰 유효: /(tabs)
 * - 토큰 없음/만료: /onboarding
 */
export default function Index() {
  const hydrated = useUserStore((s) => s.hydrated);
  const accessToken = useUserStore((s) => s.accessToken);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F1EA' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return <Redirect href={accessToken ? '/(tabs)' : '/onboarding'} />;
}
