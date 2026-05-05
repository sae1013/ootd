import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

/**
 * dev 환경에서 실기기/Android 에뮬은 localhost를 못 찾기 때문에
 * Expo가 알려주는 hostUri(metro bundler 호스트)에서 IP만 뽑아 사용한다.
 * 우선순위: EXPO_PUBLIC_API_BASE_URL > extra.apiBaseUrl > hostUri 기반 > localhost
 */
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (fromEnv) return fromEnv;

  const fromExtra = Constants.expoConfig?.extra?.apiBaseUrl as string | undefined;
  if (fromExtra && !fromExtra.includes('localhost')) return fromExtra;

  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:8000/api`;
  }

  return fromExtra ?? 'http://localhost:8000/api';
}

const baseURL = resolveBaseUrl();
console.log('[api] baseURL =', baseURL);

export const api = axios.create({
  baseURL,
  timeout: 30_000,
});

// JWT 자동 부착
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    // 토큰 만료/무효 시 자동 사인아웃 — 다음 부팅 시 onboarding으로 흘러감
    if (err?.response?.status === 401) {
      try {
        // dynamic import로 순환 의존 회피
        const { useUserStore } = await import('@/store/userStore');
        await useUserStore.getState().signOut();
      } catch {
        /* noop */
      }
    }
    return Promise.reject(err);
  },
);
