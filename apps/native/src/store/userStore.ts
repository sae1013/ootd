import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { User } from '@/types/user';

interface UserState {
  user: User | null;
  accessToken: string | null;
  /** SecureStore 부팅 후 1회 true — index.tsx가 redirect 결정할 때 사용 */
  hydrated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  accessToken: null,
  hydrated: false,
  setUser: (user) => set({ user }),
  setToken: async (token) => {
    if (token) {
      await SecureStore.setItemAsync('access_token', token);
    } else {
      await SecureStore.deleteItemAsync('access_token');
    }
    set({ accessToken: token });
  },
  signOut: async () => {
    await SecureStore.deleteItemAsync('access_token');
    set({ user: null, accessToken: null });
  },
  hydrate: async () => {
    const token = await SecureStore.getItemAsync('access_token');
    if (token && !isJwtExpired(token)) {
      set({ accessToken: token, hydrated: true });
    } else {
      if (token) await SecureStore.deleteItemAsync('access_token');
      set({ accessToken: null, hydrated: true });
    }
  },
}));

/** JWT payload의 exp(초 단위 unix time) 검증 — 파싱 실패 시 만료로 처리 */
function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    // global atob — Hermes/JSC 모두 지원
    const payload = JSON.parse(atob(b64));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}
