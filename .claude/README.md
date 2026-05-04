# \`.claude/\` — OOTD 팀 워크스페이스 설정

이 디렉토리는 Claude Code가 프로젝트를 이해하고 팀원별 역할로 동작하도록 돕는 설정입니다.

## 구조

\`\`\`
.claude/
├── agents/
│   ├── qa.md            QA 엔지니어
│   ├── native-dev.md    React Native / Expo 개발자
│   └── backend-dev.md   NestJS / PostgreSQL 개발자
└── README.md            이 파일
\`\`\`

루트 \`CLAUDE.md\`는 모든 에이전트가 공유하는 프로젝트 전반 컨텍스트입니다.

## 사용법

Claude Code 실행 후:

\`\`\`
/agent qa
/agent native-dev
/agent backend-dev
\`\`\`

또는 작업 성격에 따라 자동 위임됩니다 (예: "옷 등록 API 추가해줘" → backend-dev로 자동 전환).

## 권한 격리

각 에이전트는 자기 영역만 수정합니다:

| 에이전트 | 수정 가능 | 수정 금지 |
|---|---|---|
| qa | 테스트 코드, jest/detox 설정 | production 코드 |
| native-dev | \`apps/native/**\` | \`apps/backend/**\` |
| backend-dev | \`apps/backend/**\` | \`apps/native/**\` |

\`packages/shared-types/\`는 모두 수정 가능 (계약 변경 시 함께).

## 새 에이전트 추가

\`.md\` 파일 하나 만들고 다음 frontmatter 작성:

\`\`\`yaml
---
name: <agent-id>
description: <언제 이 에이전트가 자동 호출될지에 대한 설명>
tools: Read, Glob, Grep, Bash, Edit, Write
model: sonnet
---

<시스템 프롬프트>
\`\`\`
