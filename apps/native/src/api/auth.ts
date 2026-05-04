import { api } from './client';
import type { SignUpInput, SignInInput, AuthResponse } from '@ootd/shared-types';

export type { SignUpInput, SignInInput, AuthResponse };

export const authApi = {
  signUp: (input: SignUpInput) =>
    api.post<AuthResponse>('/auth/sign-up', input).then((r) => r.data),
  signIn: (input: SignInInput) =>
    api.post<AuthResponse>('/auth/sign-in', input).then((r) => r.data),
};
