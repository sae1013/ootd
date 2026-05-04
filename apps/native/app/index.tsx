import { Redirect } from 'expo-router';
import { useUserStore } from '@/store/userStore';

/**
 * 진입점:
 * - 로그인되어 있으면 홈으로
 * - 아니면 온보딩으로
 */
export default function Index() {
  const accessToken = useUserStore((s) => s.accessToken);
  return <Redirect href={accessToken ? '/(tabs)' : '/onboarding'} />;
}
