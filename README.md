# portfolio

스크롤에 따라 슬라이드가 넘어가는 프론트엔드 개발자 이정운의 포트폴리오입니다.

## 기술 스택

- Next.js(App Router), React, TypeScript
- Tailwind CSS v4
- Vitest + Testing Library
- ESLint(`eslint-config-next`, `eslint-plugin-boundaries`)

## 실행

Node 22와 pnpm이 필요합니다.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## 검사

```bash
pnpm lint                 # ESLint(폴더 의존 방향 포함)
pnpm type-check           # 라우트 타입 생성 후 tsc
pnpm test --coverage      # Vitest + 커버리지 기준
pnpm build                # 프로덕션 빌드
```

CI(`.github/workflows/ci.yml`)가 PR과 `main` push마다 위 순서로 실행합니다.

## 폴더 구조

```text
app/            Next.js 라우팅 전용
src/
  features/     사용자 상호작용 단위
  entities/     도메인 데이터와 표현
  shared/       ui, lib, config, styles(디자인 토큰)
content/        포트폴리오 콘텐츠(Markdown·JSON)
```

의존은 `app → features → entities → shared` 한 방향으로만 허용하며, ESLint가 검사합니다.
작업 규칙은 [CLAUDE.md](./CLAUDE.md)를 참고하세요.
