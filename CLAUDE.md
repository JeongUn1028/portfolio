# portfolio 작업 규칙

스크롤에 따라 슬라이드가 넘어가는 개인 포트폴리오(`github.com/JeongUn1028/portfolio`)다.
회사 규칙([commHEDY/dev-convention](https://github.com/commHEDY/dev-convention), 전역 `~/.claude/conventions/company.md`) 중 아래에 적은 것만 가져와 쓴다.
이 문서는 전역 `CLAUDE.md`의 리포 분류(이 리포는 "기타"에 해당)와 company.md보다 우선한다.
전역 `CLAUDE.md`의 공통 규칙(언어, 결과물 자체 점검, 커밋 전 확인, PR 이후 감시·머지 후 정리, 세션 관리)은 그대로 따른다. 단, PR 머지는 아래 "작업 순서" 8번대로 에이전트가 한다.
`pr-watch`·`post-merge-cleanup`·`verify-ui` 등 회사 리포용으로 적힌 skill도 이 리포에 적용한다. 그 안의 git·`gh` 명령도 아래 "계정"대로 개인 계정으로 실행한다.

## 계정

이 프로젝트의 git·GitHub 작업(커밋, push·fetch, 이슈, PR, CI 확인)은 모두 개인 계정 `JeongUn1028`로 한다. 회사 계정(`JeongUn-hedy`)은 이 리포에 쓰기 권한이 없다.
회사 계정 토큰은 Windows 사용자 환경 변수 `GITHUB_TOKEN`에 있어 회사 작업에 쓰이므로 건드리지 않고, 아래 리포 로컬 설정으로만 바꾼다.

| 대상 | 설정 위치 | 내용 |
| --- | --- | --- |
| 커밋 작성자 | `.git/config` `user.name`·`user.email` | `JeongUn1028 <115884993+JeongUn1028@users.noreply.github.com>` |
| git push·fetch | `.git/config` `credential.https://github.com.helper` | 전역 helper를 비우고 `gh auth token --user JeongUn1028` 토큰을 돌려주는 helper만 둔다 |
| `gh` (Claude 세션) | `.claude/settings.local.json` `env.GH_TOKEN` | 개인 계정 토큰. `GH_TOKEN`이 `GITHUB_TOKEN`보다 우선한다. `.git/info/exclude`로 커밋에서 뺀다 |

- `.git/config`·`.git/info/exclude`는 워크트리끼리 공유하지만 `.claude/settings.local.json`은 워크트리 폴더마다 따로다.
  새 워크트리에서 작업을 시작하면 이 파일이 있는지 보고, 없으면 만든 뒤 세션을 다시 시작하자고 알린다:
  `mkdir -p .claude && TOKEN=$(gh auth token --user JeongUn1028) node -e 'require("fs").writeFileSync(".claude/settings.local.json", JSON.stringify({env:{GH_TOKEN:process.env.TOKEN}}, null, 2)+"\n")'`
- 커밋·push·`gh` 명령 전에 `git config user.email`과 `gh api user --jq .login`(`JeongUn1028`)으로 계정을 확인한다.
  `gh`가 다른 계정이면(설정 파일 없음, 세션 재시작 전) 그 명령에만 `GH_TOKEN=$(gh auth token --user JeongUn1028)`을 붙인다.
- 개인 토큰이 바뀌면(`gh auth refresh`·재로그인) `.claude/settings.local.json`의 값을 다시 만든다.

## 스택

- Next.js(App Router) + React + TypeScript, 패키지 매니저 pnpm, Node 22.
- 회사 규칙의 "Next.js는 쓰지 않는다"는 적용하지 않는다. 기존 포트폴리오 [ItsMe](https://github.com/JeongUn1028/ItsMe)와 같은 스택을 쓴다.
- Next.js 16은 학습 데이터와 API·규칙이 다를 수 있다. Next.js 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 가이드를 읽는다(아래 `AGENTS.md`는 `next dev`가 관리한다).
- 개발 서버 `pnpm dev`(http://localhost:3000), 빌드 확인 `pnpm build && pnpm start`(같은 포트). 화면은 `/` 하나다.

@AGENTS.md

## 작업 순서 (파일을 바꾸는 코드 작업)

질문·설명·조사처럼 파일을 바꾸지 않는 요청에는 적용하지 않는다.

1. 요청을 GitHub 이슈로 먼저 등록한다. 템플릿(Bug / Feature / Task)과 제목 `[유형] 핵심 내용`(30자 이내, 명사형)을 따르고,
   본문의 "확인 방법"에 아래 "결과 확인" 유형을 적는다.
   사소한 변경(오타, 주석·문서 문구, 설정 값 한두 줄, 의존성 패치 버전)은 이슈 없이 진행하고 브랜치는 `<type>/<설명>`, PR 본문의 `Closes`는 생략한다.
   동작이 바뀌는 코드 수정은 한 줄이라도 사소한 변경이 아니다.
2. 최신 `main`에서 `<type>/<이슈번호>-<설명>` 브랜치를 만든다. `develop`은 두지 않는다.
   **한 번에 이슈 하나·브랜치 하나·PR 하나만 처리한다.** 머지되지 않은 브랜치 위에 다음 브랜치를 쌓지 않는다.
   작업 중 다른 문제를 발견하면 이슈로만 등록해 두고 지금 작업을 계속한다.
3. 필요한 동작을 고정하는 테스트를 먼저 작성한다(학습 모드의 "직접 구현" 영역은 사용자가 작성).
   버그·접근성 때문에 넣은 스타일(초점 가림, 대비, 화면 높이, 모션 감소 등)은 회귀 테스트로 고정하고,
   색·그림자·hover처럼 디자인 선택만 고정하는 클래스 테스트는 쓰지 않고 화면 캡처로 확인한다.
4. 테스트를 실행한다. 실패하면 고치고 다시 실행한다.
5. 통과하면 이슈에 적은 유형대로 결과를 확인하고, 그 결과로 다시 검증한다.
6. `pnpm lint && pnpm type-check && pnpm test --coverage`가 통과하는지 확인한다(스크립트가 아직 없으면 그 사실을 알린다).
   `git fetch`로 `main`에 새 커밋이 있는지 보고, 있으면 rebase한 뒤 검사를 다시 실행한다.
   그다음 `/code-review`로 독립 리뷰를 한 번 돌린다(대상: `origin/main` 대비 이 브랜치의 커밋과 커밋하지 않은 변경, `--fix` 없이).
   분명한 버그·규칙 위반은 고치고 검사를 다시 실행한다. 판단이 필요한 지적은 고치지 않고 선택지로 남긴다.
   학습 모드에서 사용자가 직접 구현한 코드는 고치지 않고 `learning-review` 방식으로 전달한다.
   마지막으로 변경 내용·커밋 메시지·PR 제목·검사 결과·결과 확인 내용·`/code-review` 결과(고친 지적, 고치지 않은 지적과 이유)를 한 번에 보여 주고 확인받는다.
7. 승인되면 커밋 → push → PR 생성(`.github/PULL_REQUEST_TEMPLATE.md`)까지 한 번에 끝낸다. PR 본문에 `Closes #이슈번호`를 넣는다.
8. PR을 만들면 바로 이어서 머지까지 한다. 이 리포에서는 `pr-watch` skill의 "머지는 절대 직접 하지 않는다"와 "머지해 주세요" 알림 대신 아래를 따른다.
   - CI 워크플로(`.github/workflows/`)가 있으면 `pr-watch`대로 CI를 감시하고, 통과하면 머지한다. 실패하면 머지하지 않고 알린다.
   - CI 워크플로가 없으면 CI 감시를 시작하지 않고(`no checks reported`를 기다리지 않는다) 6번의 로컬 검사 결과를 기준으로 바로 머지한다.
   - 학습 모드 작업이면 `learning-review`의 작업 요약(직접 구현이 있으면 리뷰·확인 질문까지)을 마친 뒤에 머지한다.
   - 머지는 JeongUn1028 계정으로 `gh pr merge <번호> --squash`. 이어서 묻지 않고 `post-merge-cleanup` skill로 정리한 뒤,
     최신 `main`에서 검사(lint·type-check·test·build)를 실행해 결과를 알린다(스크립트가 아직 없으면 그 사실을 알린다).
   - CI 실패, 충돌, 커밋 승인 뒤 바뀐 계획이 있으면 머지하지 않고 멈춘 뒤 확인받는다.
   - 전역 hook(`guard-git.sh`)은 `AUTO_MERGE_REPOS`에 등록된 이 리포의 `gh pr merge`만 허용한다(머지 API 직접 호출은 막힌다).

## Git

- 브랜치 type: `feat/fix/hotfix/refactor/chore/docs/release`, 설명은 영문 소문자 kebab-case 3~5 단어. `main` 직접 push 금지.
- 커밋: Conventional Commits `<type>: <한글 명령형 subject>`. scope는 쓰지 않는다. 제목 50자 권장(72자 이하), 마침표·과거형 금지.
  body에는 "왜"를 쓴다. 한 커밋에 하나의 논리적 변경, 자동 포맷(`style`)은 별도 커밋.
- PR 제목은 커밋 형식과 같고 이슈 번호를 붙이지 않는다(`feat: 슬라이드 덱 추가`). 이슈 연결은 본문의 `Closes #이슈`로 한다.
- PR 크기는 변경 300줄 이하 목표, 400줄을 넘으면 이슈를 하위 이슈로 나누고 이번 작업에서는 그중 하나만 PR로 만든다.
- PR을 올린 뒤 리뷰가 시작되기 전에는 rebase 후 `--force-with-lease`로 push해도 된다(`--force` 금지).
- CI(`.github/workflows/ci.yml`)는 PR과 `main` push마다 lint → type-check → test(coverage) → build 순서로 실행한다.

## 결과 확인 (변경 유형별)

전역 `CLAUDE.md`의 "결과 확인 방법"을 따른다. 이 리포에서 쓰는 유형은 아래와 같다.

| 유형      | 판단 기준                         | 확인 방법                                                    |
| --------- | --------------------------------- | ------------------------------------------------------------ |
| UI        | 화면에 보이는 것이 바뀜           | `verify-ui` skill(Playwright + 시스템 Chrome 캡처). 데스크톱·모바일 모두 |
| 빌드·설정 | Next 설정·tsconfig·환경 변수·의존성 | `pnpm build` 뒤 `pnpm start`로 띄워 첫 화면과 콘솔 에러 확인 |
| 로직만    | 위에 해당 없음                    | 테스트 출력으로 대신한다                                     |

- 스크롤 연동 애니메이션은 캡처 한 장으로 판단할 수 없으므로, 슬라이드 경계 앞·중간·뒤 스크롤 위치에서 각각 캡처한다.
- 결과물은 `~/.claude/captures/portfolio/<브랜치 이름>/`에 두고 리포에 커밋하지 않는다.

## 테스트

- 러너는 Vitest. 컴포넌트는 RTL로 **구현이 아닌 동작**을 검증한다(`getByRole` 우선, `userEvent`). E2E는 Playwright.
- 네트워크 모킹은 MSW로만 한다(`vi.mock('axios')`, `vi.stubGlobal("fetch")` 금지). 스냅샷 테스트 금지.
- 커버리지 70% 이상을 유지하고, `src/features/*/model`과 `src/shared/lib`는 90% 이상으로 둔다.
- 테스트 이름은 "~하면 ~한다" 형태의 한글 문장, 본문은 Arrange–Act–Assert.

## TypeScript·네이밍

- `strict` 유지. `any`, `enum`, non-null 단언(`!`), `@ts-ignore`, `var`, `==` 금지 → `unknown`+좁히기, `as const` 객체, 명시적 검사, `@ts-expect-error`+사유.
- 객체 형태는 `interface`, 유니온·교차·매핑은 `type`. `as`보다 타입 가드.
- 함수·컴포넌트 모두 화살표 함수 + `const`. 매개변수 3개 이상이면 객체로. export 함수·컴포넌트·훅은 반환 타입을 명시한다(컴포넌트는 `ReactElement`).
- `const`와 불변 업데이트. "값 없음"은 `undefined`로 통일(`null`은 외부 경계에서만).
- named export 기본. default export는 **Next.js가 요구하는 파일**(`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `opengraph-image.tsx` 등)과 설정 파일만 쓴다.
- 에러는 삼키지 않는다. 도메인 에러는 `Error` 상속 클래스.
- 주석은 "왜"만. 주석 처리된 코드 커밋 금지. `TODO`는 `// TODO(#123): ...`. export 함수·타입에는 JSDoc + 사용 예시.
- 변수·함수·훅 camelCase, 컴포넌트·클래스·타입 PascalCase, 상수 UPPER_SNAKE_CASE, 폴더 kebab-case.
- 파일: 컴포넌트 `ProjectSlide.tsx`, 훅·유틸 `useSlideProgress.ts`, 테스트 `<원본>.test.ts(x)`. Next.js 특수 파일은 Next.js 이름을 따른다.
- 축약어 금지(`btn`, `idx`, `res`, `err`). 타입에 `I`/`Type` 접두·접미어 금지. boolean은 `is/has/can/should`.
- 함수는 동사로 시작: `get/fetch/create/update/delete/handle/on/to/format/parse/validate/is/has`. Props 타입은 `<Component>Props`.

## 폴더 구조·의존 방향

회사 규칙의 `app → pages → features → entities → shared`를 Next.js App Router에 맞춰 아래처럼 쓴다.

```text
app/            Next.js 라우팅 전용(page·layout·metadata). 화면 조합은 src/에서 가져와 배치만 한다
src/
  features/     슬라이드 덱 동작처럼 사용자 상호작용 단위
  entities/     프로젝트·이력 같은 도메인 데이터와 그 표현
  shared/       ui, lib(순수 함수), config, styles(디자인 토큰)
content/        포트폴리오 콘텐츠(Markdown·JSON)
```

- 의존은 `app → features → entities → shared` 한 방향으로만. feature 간 직접 import 금지, 공개는 모듈 루트 `index.ts`로만.
- 경로 별칭은 `@/` 하나(`@/*` → `src/*`). ESLint(`eslint.config.mjs`)가 `boundaries`로 방향을, `no-restricted-imports`로 모듈 루트 공개(다른 모듈 내부 파일 import 금지)를 강제한다.
- `content/`는 import하지 않는다. `src/entities`의 서버 코드에서만 `fs`로 `path.join(process.cwd(), "content", ...)`를 읽는다.
- 파일 200줄, 폴더당 파일 10개를 넘으면 분리를 검토한다.

## React·스타일

- 함수 컴포넌트 + Hooks만, `React.FC` 금지. Props는 `interface <Component>Props`. boolean prop `is/has/should`, 이벤트 prop `on<Event>`, 핸들러 `handle<Event>`.
- 기본은 Server Component로 두고, 브라우저 API·상태·이벤트가 필요한 컴포넌트만 `"use client"`로 분리한다.
- 상태: 로컬 UI는 `useState`, 공유 클라이언트 상태는 Zustand, 폼은 React Hook Form + Zod, 공유 가능한 위치(현재 슬라이드 등)는 URL.
  파생 값은 상태로 만들지 않는다.
- `useEffect`는 외부 시스템 동기화(스크롤·IntersectionObserver·ResizeObserver 등)에만. `useMemo`/`useCallback`/`React.memo`는 측정된 필요가 있을 때만.
- 리스트 `key`에 index 금지(정적 리스트 제외). 클릭 요소는 `<button>`/`<a>`만. a11y 린트 경고를 끄지 않는다.
- 스타일: Tailwind 기본, 예외만 CSS Modules. CSS-in-JS 금지. 조건부 클래스는 `cn`, variant는 `cva`. 모바일 퍼스트.
- 디자인 토큰은 `@commhedy/theme` 대신 이 리포의 `src/shared/styles`(Tailwind `@theme`)에 정의하고, 임의 값(`w-[37px]` 등) 대신 토큰을 쓴다.
  `@commhedy/*` 회사 패키지는 쓰지 않는다.
- 환경 변수는 `src/shared/config/env.ts`에서 Zod로 검증한다(브라우저 노출 값만 `NEXT_PUBLIC_` 접두어).
  Next.js는 코드에 그대로 적힌 `process.env.NEXT_PUBLIC_X`만 클라이언트 번들에 넣으므로, `schema.parse(process.env)`처럼 통째로 넘기지 않고 값마다 `process.env.NEXT_PUBLIC_X`를 적어 넘긴다.

## 학습 모드

전역 `~/.claude/conventions/learning.md`를 그대로 적용한다(구현 레벨·설계 단계, 설계는 사용자가, 직접 구현 영역 비워 두기, 리뷰, 힌트, 학습 기록).
학습 기록의 리포 칸에는 `JeongUn1028/portfolio`를 적는다.

## 가져오지 않은 회사 규칙

- `develop` 브랜치와 승인 인원(`develop` 1명·`main` 2명) 조건, "머지는 사용자가 한다" — 혼자 쓰는 리포라 `main` 하나로 두고 승인 조건 없이 에이전트가 머지한다(CI가 있으면 통과 후, 없으면 로컬 검사 기준. "작업 순서" 8번).
- 협업 원칙(다른 사람 브랜치, 공용 설정 분리 등)과 리뷰 코멘트 접두어.
- `@commhedy/ui`·`@commhedy/theme` 패키지와 공통 컴포넌트 이관 기준.
- `shared/ui` Storybook 필수 규칙.
- Node 백엔드 규칙, TanStack Query·API 클라이언트 규칙(서버 API가 없는 정적 사이트).
- SemVer 태그·CHANGELOG 등 릴리즈 규칙.
