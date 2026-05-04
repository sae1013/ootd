import { authApi } from '@/api/auth';
import { useUserStore } from '@/store/userStore';

export async function signUp(email: string, password: string, displayName?: string) {
  const { accessToken } = await authApi.signUp({ email, password, displayName });
  await useUserStore.getState().setToken(accessToken);
  return accessToken;
}

export async function signIn(email: string, password: string) {
  const { accessToken } = await authApi.signIn({ email, password });
  await useUserStore.getState().setToken(accessToken);
  return accessToken;
}
