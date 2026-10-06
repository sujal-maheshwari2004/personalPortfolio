import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  // Hairline kernel + figures run verbatim (validated by the hairline-create skill).
  {
    ignores: [
      "dist",
      "dev-dist",
      "public",
      ".agents",
      ".claude",
      "src/lib/hairline/kernel.js",
      "src/figures",
    ],
  },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]", argsIgnorePattern: "^_" }],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      // Experimental React-Compiler rules (v6) that false-positive on idiomatic
      // patterns here (r3f uniform mutation in useFrame, setState in effects).
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/immutability": "off",
    },
  },
  // Node-side files (build scripts, config)
  {
    files: ["scripts/**/*.{js,mjs}", "*.config.{js,mjs}", "vite.config.js"],
    languageOptions: { globals: globals.node },
  },
  // Tests
  {
    files: ["**/*.test.{js,jsx}", "tests/**/*.{js,jsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  // shadcn/ui generated primitives — relax fast-refresh noise
  {
    files: ["src/components/ui/**/*.{js,jsx}"],
    rules: { "react-refresh/only-export-components": "off" },
  },
];
