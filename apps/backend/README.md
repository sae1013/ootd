# ootd-backend — 오늘 뭐 입지 (NestJS + PostgreSQL)

## 빠른 시작

```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수
cp .env.example .env
# .env 열어서 OPENAI_API_KEY 입력

# 3. 데이터베이스 (Docker로 PostgreSQL + pgvector)
docker compose up -d postgres

# 4. Prisma 마이그레이션
npx prisma migrate dev --name init
npx prisma generate

# 5. 개발 서버
npm run start:dev
```

서버 실행 후:
- API: http://localhost:8000/api
- Swagger 문서: http://localhost:8000/docs

## 모듈 구조

```
src/
├── auth/         JWT 기반 회원가입/로그인
├── users/        사용자 정보
├── clothing/     옷장 CRUD + 사진 업로드 + Vision 자동 분석
├── outfits/      코디 CRUD, 북마크, "이 코디 입기"
├── recommend/    AI 코디 추천 + 코디 이미지 생성
├── openai/       OpenAI 클라이언트 (Vision, GPT, Image)
├── storage/      이미지 업로드 (sharp 압축 → 로컬/S3)
├── prisma/       PrismaService (글로벌)
├── config/       환경 변수
└── common/       guards, decorators
```

## 주요 엔드포인트

| Method | Path | 설명 |
|---|---|---|
| POST | `/api/auth/sign-up` | 회원가입 |
| POST | `/api/auth/sign-in` | 로그인 (JWT 발급) |
| GET | `/api/users/me` | 내 정보 |
| GET | `/api/clothing?category=TOP` | 옷장 조회 |
| POST | `/api/clothing` | 옷 등록 (multipart, image 필드) |
| DELETE | `/api/clothing/:id` | 옷 삭제 |
| GET | `/api/outfits` | 코디 목록 |
| POST | `/api/outfits` | 코디 저장 |
| PATCH | `/api/outfits/:id/wear` | 이 코디 입기 (캘린더 기록) |
| GET | `/api/outfits/calendar?from=&to=` | 날짜 범위 코디 |
| POST | `/api/recommend` | 오늘의 코디 추천 (날씨/상황 기반) |
| POST | `/api/recommend/image` | 코디 비주얼 이미지 생성 |

## AI 호출 전략

- **Vision**: 옷 등록 시 1회만 호출 (메타데이터 캐싱)
- **GPT**: 추천 시 텍스트 메타데이터만 사용 → 빠르고 저렴
- **Image (gpt-image-1)**: 사용자가 명시적으로 요청할 때만 (비용 큼)

## TODO

- [ ] pgvector 임베딩 컬럼 활성화 + 유사도 검색
- [ ] S3 storage driver 구현
- [ ] 추천 결과 캐싱 (날짜+컨텍스트 키)
- [ ] Refresh token
- [ ] e2e 테스트
