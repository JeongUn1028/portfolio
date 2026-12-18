import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

// CLAUDE.md "폴더 구조·의존 방향": app → features → entities → shared 한 방향만 허용한다.
const LAYERS = [
  { type: "app", pattern: "app" },
  { type: "feature", pattern: "src/features/*", capture: ["name"] },
  { type: "entity", pattern: "src/entities/*", capture: ["name"] },
  { type: "shared", pattern: "src/shared" },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { boundaries },
    settings: {
      "boundaries/elements": LAYERS,
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: { to: { element: { types: ["feature", "entity", "shared"] } } },
            },
            {
              // feature 간 직접 import 금지: 같은 feature 안이거나 아래 레이어만 허용한다.
              from: { element: { type: "feature" } },
              allow: [
                { to: { element: { type: "feature", captured: { name: "{{ from.element.captured.name }}" } } } },
                { to: { element: { types: ["entity", "shared"] } } },
              ],
            },
            {
              from: { element: { type: "entity" } },
              allow: [
                { to: { element: { type: "entity", captured: { name: "{{ from.element.captured.name }}" } } } },
                { to: { element: { type: "shared" } } },
              ],
            },
            {
              from: { element: { type: "shared" } },
              allow: { to: { element: { type: "shared" } } },
            },
          ],
        },
      ],
    },
  },
  {
    // CLAUDE.md "TypeScript·네이밍"
    rules: {
      eqeqeq: ["error", "always"],
      "no-var": "error",
      "prefer-const": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-restricted-syntax": [
        "error",
        { selector: "TSEnumDeclaration", message: "enum 대신 as const 객체를 씁니다." },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-expect-error": "allow-with-description" }],
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      "react/function-component-definition": [
        "error",
        { namedComponents: "arrow-function", unnamedComponents: "arrow-function" },
      ],
      "import/no-default-export": "error",
      // 다른 모듈은 루트 index.ts로만 가져온다. 같은 모듈 안에서는 상대 경로를 쓴다.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^@/(features|entities)/[^/]+/.+|^@/shared/[^/]+/.+",
              message: "모듈 내부 파일 대신 모듈 루트(index.ts)에서 가져옵니다.",
            },
          ],
        },
      ],
    },
  },
  {
    // default export는 Next.js가 요구하는 파일과 설정 파일에만 허용한다.
    files: ["app/**/*.{ts,tsx}", "*.config.{ts,mts,mjs}"],
    rules: { "import/no-default-export": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);

export default eslintConfig;
