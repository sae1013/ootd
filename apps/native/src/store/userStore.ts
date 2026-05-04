import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { User } from '@/types/user';

interface UserState {
  user: User | null;
  accessToken: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  accessToken: null,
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
    set({ accessToken: token });
  },
}));
