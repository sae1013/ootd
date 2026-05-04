// 시안에서 추출한 컬러 토큰 (NativeWind와 동일하게 유지)
export const colors = {
  background: '#F5F1EA',
  surface: '#FFFFFF',
  surfaceAlt: '#EDE7DC',

  primary: '#3B4A2F',
  accent: '#D97842',

  brown: '#5C4033',
  cream: '#E8DFCF',
  border: '#E5DFD3',

  textPrimary: '#1F1F1F',
  textSecondary: '#6B6B6B',
  textMuted: '#9B9B9B',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
