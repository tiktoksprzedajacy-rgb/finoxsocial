import js from "@eslint/js";

export default [
  {
    ignores: ["dist/**", "node_modules/**", "i"]
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        document: "readonly",
        window: "readonly",
        setInterval: "readonly",
        setTimeout: "readonly",
        clearInterval: "readonly"
      },
      parserOptions: {
        ecmaFeatures: { jsx: true }
      }
    },
    rules: {
      "no-unused-vars": "off"
    }
  }
];
