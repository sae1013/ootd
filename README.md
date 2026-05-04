# ootd — 오늘 뭐 입지

옷장 사진을 올리면 AI가 분석하고 날씨/상황에 맞춰 코디를 추천해주는 앱.

## 모노레포 구조

```
ootd/
├── apps/
│   ├── backend/          @ootd/backend  — NestJS + PostgreSQL + Prisma
│   └── native/           @ootd/native   — React Native + Expo Router
├── packages/
│   └── shared-types/     @ootd/shared-types — 백/앱 공유 타입
├── package.json          # 루트 (workspaces, turbo)
├── pnpm-workspace.yaml
├── turbo.json
└── .claude/              # Claude Code 팀 설정 (있다면)
```

## 빠른 시작

```bash
# 1. pnpm 설치 (한 번만)
npm install -g pnpm

# 2. 루트에서 의존성 한 번에 설치
cd ~/repo/ootd
pnpm install

# 3. DB 띄우기
cd apps/backend && docker compose up -d postgres && cd ../..

# 4. Prisma 마이그레이션
pnpm --filter @ootd/backend prisma migrate dev --name init

# 5. 백엔드 + 앱 동시 실행
pnpm dev
```

또는 따로:

```bash
pnpm dev:backend     # 백엔드만
pnpm dev:native      # 앱만
```

## 환경 변수

```bash
cp apps/backend/.env.example apps/backend/.env
# OPENAI_API_KEY 입력

cp apps/native/.env.example apps/native/.env
```

## 자주 쓰는 명령

| 명령 | 설명 |
|---|---|
| `pnpm dev` | 모든 앱 dev 모드 |
| `pnpm build` | 모든 앱 빌드 (의존성 그래프 순서대로) |
| `pnpm lint` | 전체 린트 |
| `pnpm type-check` | 전체 타입 체크 |
| `pnpm --filter @ootd/backend <cmd>` | 백엔드 한정 명령 |
| `pnpm --filter @ootd/native <cmd>` | 앱 한정 명령 |
| `pnpm --filter @ootd/shared-types build` | 공유 타입 빌드 |

## 패키지 의존성 그래프

```
@ootd/native ───┐
                ├──► @ootd/shared-types
@ootd/backend ──┘
```

타입을 한 곳에서 정의해서 백/앱이 같이 씁니다. 백엔드 DTO 변경 → 앱 타입 자동 반영.

## 기술 스택

- **모노레포**: pnpm workspaces + Turborepo
- **백엔드**: NestJS, Prisma, PostgreSQL + pgvector, OpenAI
- **앱**: React Native, Expo SDK 52, Expo Router, NativeWind, Zustand, TanStack Query
- **공통**: TypeScript

## 작업 가이드

각 앱의 자세한 정보는 하위 README 참고:
- [apps/backend/README.md](./apps/backend/README.md)
- [apps/native/README.md](./apps/native/README.md)
