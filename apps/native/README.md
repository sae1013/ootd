# ootd-native — 오늘 뭐 입지 (React Native + Expo)

## 빠른 시작

```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수
cp .env.example .env
# .env 의 EXPO_PUBLIC_API_BASE_URL 을 백엔드 주소로

# 3. 개발 서버
npm start
# 그 다음:
#   i → iOS 시뮬레이터
#   a → Android 에뮬레이터
#   Expo Go 앱으로 QR 스캔
```

> 카메라/이미지 픽커 같은 네이티브 모듈을 자유롭게 쓰려면 **Development Build** 권장:
> ```
> npx eas-cli build --profile development --platform ios
> ```

## 폴더 구조

```
ootd-native/
├── app/                    # Expo Router (파일 기반 라우팅)
│   ├── _layout.tsx         # 루트 (Provider, Theme)
│   ├── index.tsx           # 진입 (인증 체크)
│   ├── onboarding.tsx      # 시안 1
│   ├── (tabs)/
│   │   ├── _layout.tsx     # 탭바 (홈/옷장/+/캘린더/마이)
│   │   ├── index.tsx       # 시안 2 — 홈
│   │   ├── closet.tsx      # 옷장
│   │   ├── add.tsx         # 옷 추가
│   │   ├── calendar.tsx
│   │   └── profile.tsx
│   ├── item/[id].tsx       # 시안 3 — 옷 상세
│   └── outfit/[id].tsx     # 시안 4 — 코디 상세
├── src/
│   ├── components/
│   │   ├── common/         # Button, Card, Tag
│   │   ├── home/           # TodayStyleCard, CategoryFilter, OutfitRecommendCard
│   │   ├── closet/
│   │   ├── item/
│   │   └── outfit/
│   ├── hooks/              # useCloset, useOutfits, useRecommend, useImagePicker, useWeather
│   ├── store/              # Zustand (userStore)
│   ├── api/                # axios 클라이언트 + 도메인별 호출
│   ├── services/
│   ├── types/              # ClothingItem, Outfit, WeatherInfo
│   ├── constants/          # 컬러, 카테고리
│   └── utils/
└── assets/
```

## 기술 스택

- **Expo SDK 52** + **Expo Router** (파일 기반 라우팅)
- **TypeScript** (path alias `@/*` → `src/*`)
- **NativeWind** (RN용 Tailwind, 디자인 토큰 일치)
- **Zustand** (인증/유저 상태)
- **TanStack Query** (서버 상태/캐싱)
- **expo-image** + **expo-image-picker** + **expo-image-manipulator**
- **expo-secure-store** (JWT 저장)
- **axios** (HTTP 클라이언트)

## 화면 → 시안 매핑

| 시안 | 라우트 | 파일 |
|---|---|---|
| 1번 시작하기 | `/onboarding` | `app/onboarding.tsx` |
| 2번 홈 | `/(tabs)/` | `app/(tabs)/index.tsx` |
| 3번 옷 상세 | `/item/[id]` | `app/item/[id].tsx` |
| 4번 코디 상세 | `/outfit/[id]` | `app/outfit/[id].tsx` |

## 디자인 토큰

`tailwind.config.js` + `src/constants/colors.ts` 동기화:
- `bg-background` `#F5F1EA` (베이지 메인 배경)
- `bg-primary` `#3B4A2F` (다크 올리브 — CTA, 추천 카드)
- `bg-accent` `#D97842` (오렌지 — FAB)
- `bg-surface-alt` `#EDE7DC` (보조 카드)

## TODO

- [ ] 로그인/회원가입 화면 (`app/(auth)/sign-in.tsx`)
- [ ] 캘린더 그리드 + 날짜별 코디 표시
- [ ] 옷 상세에 "잘 어울리는 아이템" 실데이터 연동
- [ ] 코디 비주얼 이미지 lazy 생성 (gpt-image-1)
- [ ] 푸시 알림 (아침에 오늘 코디 리마인드)
- [ ] 다크 모드
