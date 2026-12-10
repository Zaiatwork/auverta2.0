import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Brand rule: no monospace fonts anywhere (labels use Inter via the font-mono token)
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportDeclaration[source.value='next/font/google'] ImportSpecifier[imported.name=/Mono/]",
          message: "No monospace fonts on this site. Labels use Inter (brand rule).",
        },
        {
          selector: "Literal[value=/monospace|JetBrains/i]",
          message: "No monospace fonts on this site. Use font-sans or font-display (brand rule).",
        },
        {
          selector: "TemplateElement[value.raw=/monospace|JetBrains/i]",
          message: "No monospace fonts on this site. Use font-sans or font-display (brand rule).",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build output, screenshots and the Lighthouse CI config (CommonJS by design)
    ".vercel/**",
    ".shots/**",
    "lighthouserc.cjs",
  ]),
]);

export default eslintConfig;
