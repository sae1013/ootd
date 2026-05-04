# OOTD — 오늘 뭐 입지

옷장 사진을 올리면 AI가 분석하고 날씨/상황에 맞춰 코디를 추천해주는 모바일 앱.
내가 가진 옷의 조합을 다양하게 하여, 출근룩, 미팅룩, 데이트룩과 같이 상황에 맞는 코디를 추천해준다.

## 모노레포 구조

```
ootd/
├── apps/
│   ├── backend/              @ootd/backend     — NestJS + Prisma + PostgreSQL
│   └── native/               @ootd/native      — React Native + Expo Router
├── packages/
│   └── shared-types/         @ootd/shared-types — 백/앱 공유 타입
├── .claude/
│   └── agents/               역할별 sub-agent (QA, Native, Backend)
├── package.json              pnpm workspaces + Turborepo
├── pnpm-workspace.yaml
└── turbo.json
```

## 기술 스택

- **모노레포**: pnpm workspaces + Turborepo
- **백엔드**: NestJS, Prisma, PostgreSQL + pgvector, OpenAI (Vision/GPT/gpt-image-1)
- **앱**: Expo SDK 54, Expo Router, NativeWind, Zustand, TanStack Query, axios
- **공통**: TypeScript

## 자주 쓰는 명령

| 명령 | 설명 |
|---|---|
| `pnpm dev` | 모든 앱 동시 실행 (turbo) |
| `pnpm dev:backend` | NestJS dev 서버 (http://localhost:8000) |
| `pnpm dev:native` | Expo dev 서버 (http://localhost:3000) |
| `pnpm --filter @ootd/shared-types build` | 공유 타입 빌드 |
| `pnpm --filter @ootd/backend prisma migrate dev` | DB 마이그레이션 |
| `pnpm --filter @ootd/native dlx expo-doctor` | Expo 진단 |
| `pnpm type-check` | 전체 타입 체크 |
| `pnpm lint` | 전체 린트 |

## 팀 역할 (Sub-agents)

특정 역할 컨텍스트에서 작업하려면:

```
/agent qa             — QA 엔지니어 (테스트, 검증)
/agent native-dev     — 네이티브 개발자 (apps/native)
/agent backend-dev    — 백엔드 개발자 (apps/backend)
```

자세한 정의는 `.claude/agents/*.md` 참고.

## 시안 → 화면 매핑

| 시안 | 라우트 | 파일 |
|---|---|---|
| 1. 시작하기 | `/onboarding` | `apps/native/app/onboarding.tsx` |
| 2. 홈 | `/(tabs)/` | `apps/native/app/(tabs)/index.tsx` |
| 3. 옷 상세 | `/item/[id]` | `apps/native/app/item/[id].tsx` |
| 4. 코디 상세 | `/outfit/[id]` | `apps/native/app/outfit/[id].tsx` |

## 데이터 흐름

```
[옷 등록]
사용자 사진 → Expo image-manipulator(압축) → POST /api/clothing
  → Storage 업로드 → OpenAI Vision 분석 → DB 저장

[코디 추천]
홈 진입 → 위치/날씨 → POST /api/recommend
  → GPT-4가 옷장 메타데이터 + 컨텍스트로 코디 3개 생성
  → (사용자가 카드 탭하면) gpt-image-1로 비주얼 생성

[캘린더]
코디 상세 → "이 코디 입기" → outfits.wornAt = today
```

## 환경 변수

- `apps/backend/.env` — `DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_KEY`
- `apps/native/.env` — `EXPO_PUBLIC_API_BASE_URL`

`.env.example` 파일 보고 채워서 사용. 절대 커밋 금지.

## 코딩 컨벤션

- 함수/변수: camelCase
- 컴포넌트/타입: PascalCase
- 상수: SCREAMING_SNAKE_CASE
- 한국어 주석 OK
- 공유될 수 있는 타입은 `@ootd/shared-types` 패키지에 정의 → 양쪽에서 import
