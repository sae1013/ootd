# 현재 작업 상태 (Last updated: 2026-05-04)

이 파일은 새로운 Claude 세션이 컨텍스트를 빠르게 회복할 수 있도록 작성된 것입니다.

## 한 줄 요약

**OOTD (오늘 뭐 입지) 모노레포 초기 셋업 완료.** 백엔드 + 앱 스캐폴딩 끝났고, Expo dev 서버는 정상 구동 확인됨. 백엔드는 아직 안 띄움. 실제 기능 구현 단계로 진입 직전.

## 작업한 것 (완료)

### 인프라
- [x] pnpm workspaces + Turborepo 모노레포 (\`apps/*\`, \`packages/*\`)
- [x] 루트 \`.npmrc\`에 \`node-linker=hoisted\` (pnpm + RN 호환)
- [x] \`pnpm.overrides\`로 react/react-native/worklets 단일 버전 강제
- [x] \`.gitignore\` (env, node_modules, native build artifacts, uploads 등)
- [x] git 초기화 + 원격 저장소 \`git@github.com:sae1013/ootd.git\` 연결
- [x] CLAUDE.md, .claude/agents/{qa,native-dev,backend-dev}.md, .claude/README.md

### 백엔드 (\`apps/backend\`, \`@ootd/backend\`)
- [x] NestJS 10 골격: main.ts, app.module.ts, ConfigModule
- [x] 모듈 8개: auth, users, clothing, outfits, recommend, openai, storage, prisma
- [x] Prisma 스키마: User, ClothingItem, Outfit, OutfitItem (M:N), Category/Season enum
- [x] JWT 회원가입/로그인 + bcrypt
- [x] OpenAI 통합 서비스 (Vision/GPT/gpt-image-1 모두 구현)
- [x] 이미지 업로드 (sharp 1024px 압축, 로컬 storage driver)
- [x] Swagger \`/docs\`
- [x] Docker Compose (pgvector/pgvector:pg16)
- [x] DTO + class-validator
- [x] **아직 실행/테스트 안 됨** — \`docker compose up\` + \`prisma migrate dev\` 필요

### 앱 (\`apps/native\`, \`@ootd/native\`)
- [x] Expo SDK **54** + Expo Router 6 (파일 기반 라우팅)
- [x] 시안 4개 화면 모두 구현:
  - \`/onboarding\` (시안 1)
  - \`/(tabs)/\` 홈 + closet/add/calendar/profile (시안 2)
  - \`/item/[id]\` (시안 3)
  - \`/outfit/[id]\` (시안 4)
- [x] NativeWind v4 + 디자인 토큰 (베이지/올리브/오렌지)
- [x] axios + TanStack Query + Zustand 상태 관리
- [x] 카메라/갤러리 픽처 + 이미지 압축 훅
- [x] **iOS 시뮬레이터에서 화면 띄우기 확인 완료**
- [ ] 실제 백엔드 API와 통신은 아직 안 해봄 (백엔드 안 띄워서)

### 공유 패키지 (\`packages/shared-types\`, \`@ootd/shared-types\`)
- [x] ClothingItem, Outfit, User, WeatherInfo, Auth, Recommend 타입
- [x] dist 빌드 → 양쪽 앱이 import
- [x] tsc --watch dev 모드

## 안 한 것 (해야 할 것 — 우선순위순)

1. **백엔드 띄우기 + e2e 검증**
   - Docker로 PostgreSQL 띄우기
   - Prisma migrate 첫 실행
   - Swagger에서 회원가입/로그인 API 테스트

2. **앱 로그인/회원가입 화면 추가**
   - 현재는 온보딩에서 바로 홈으로 — 인증 흐름 X
   - \`app/(auth)/sign-in.tsx\`, \`sign-up.tsx\` 신규 작성

3. **옷 등록 → Vision 분석 end-to-end** (핵심 기능 1)
   - 이미 picker, 압축, API 호출, 백엔드 분석 로직 모두 작성됨
   - 실제 동작 검증 필요

4. **홈 추천 카드 실데이터로 교체**
   - 현재 mock fallback 사용 중

5. **캘린더 그리드 구현** (현재 placeholder)

6. **gpt-image-1 코디 비주얼 lazy 생성** (비용 큼, 사용자 탭할 때만)

## 알려진 이슈 / 주의사항

### 의존성 버전
- **react-native-worklets 0.8.1**: Expo SDK 54의 expected는 0.5.1이지만 reanimated 4.1.7이 0.8.1을 요구함. \`package.json\`의 \`expo.install.exclude\`에 등록해서 doctor 경고 무시.
- 절대 \`pnpm add\` 하지 말고 \`pnpm dlx expo install\` 사용 (SDK 호환 자동 정렬)

### pnpm 모노레포 호환
- 루트 \`.npmrc\`의 \`node-linker=hoisted\`가 핵심
- 새 패키지 추가 후 \`getDevServer is not a function\` 같은 에러 나면 \`pnpm install\` 다시 + Metro \`--clear\`

### OpenAI 키
- 백엔드 \`.env\`의 \`OPENAI_API_KEY\` 미설정 상태 — 사용자가 직접 입력 필요

### Sandbox 흔적
- 이전 Cowork 세션 흔적으로 \`.git/index.lock\`이 한 번 남았던 적 있음. 만약 git 명령이 안 먹으면 그것부터 의심.

## 주요 결정 로그 (왜 이렇게 했는지)

| 결정 | 이유 |
|---|---|
| Expo + RN (vs 네이티브 분리) | 1인 개발 + 풀스택 TS, 시안의 비주얼은 RN 충분히 표현 가능 |
| 모노레포 (vs 멀티레포) | 백/앱 타입 공유, 1인 개발자에 컨텍스트 스위칭 ↓ |
| pnpm + Turborepo | 가장 가벼운 모노레포 도구 조합 |
| NestJS (vs Express) | DI/모듈/Swagger/검증이 내장 — 스피드 트레이드오프 가치 있음 |
| Prisma (vs TypeORM) | 스키마 우선 + 마이그레이션 DX 압도적 |
| PostgreSQL + pgvector (vs MongoDB) | 옷-코디 M:N 관계 + 임베딩 유사도 검색 한 번에 |
| OpenAI 3종 분리 사용 | Vision은 1회/등록시, GPT는 추천시(텍스트만), Image는 lazy → 비용 최적 |
| NativeWind (vs StyleSheet) | 디자인 토큰을 클래스로 일관성 유지 |
| Zustand + TanStack Query | 클라이언트 vs 서버 상태 분리 — 보일러플레이트 최소 |
| JWT + SecureStore | 모바일 표준, refresh token은 추후 |

## 시작 명령 치트시트

\`\`\`bash
# 프로젝트 디렉토리
cd ~/repo/ootd

# 의존성 (이미 설치됨)
pnpm install

# 공유 타입 빌드 (앱이 의존)
pnpm --filter @ootd/shared-types build
# 또는 watch 모드
pnpm --filter @ootd/shared-types dev

# 백엔드 (DB 먼저)
cd apps/backend
docker compose up -d postgres
pnpm prisma migrate dev --name init
cd ../..
pnpm dev:backend                       # → http://localhost:3000/docs

# 앱
pnpm dev:native                        # → QR 또는 i (iOS 시뮬레이터)

# 둘 다 동시
pnpm dev
\`\`\`
