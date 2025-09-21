import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals"),
  {
    // Configuration globale
    rules: {
      // Vous pouvez garder certaines règles activées globalement
    }
  },
  {
    // Désactiver les règles spécifiques pour certains fichiers
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    rules: {
      "@next/next/no-img-element": "warn", // Mettre en warning plutôt qu'erreur
    }
  },
  {
    // Désactiver complètement pour les composants spécifiques
    files: [
      "components/CameraCapture.js",
      "components/InvoicePreview.js",
      "app/page.js"
    ],
    rules: {
      "@next/next/no-img-element": "off",
      "react/no-unescaped-entities": "off"
    }
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;