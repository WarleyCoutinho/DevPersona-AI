import tseslint from "typescript-eslint";

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  { ignores: ["**/dist/**", "**/.next/**", "**/node_modules/**", "**/src/generated/**"] },
);
