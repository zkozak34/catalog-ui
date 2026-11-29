import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  // Genel site veritabanına doğrudan erişmez; yalnızca src/lib/public-data.ts üzerinden okur (açık select ile).
  {
    files: ["src/app/(public)/**/*.{ts,tsx}", "src/components/public/**/*.{ts,tsx}", "src/app/layout.tsx", "src/app/sitemap.ts", "src/app/robots.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [
          { name: "@/lib/db", message: "Genel sayfalarda doğrudan db kullanmayın; src/lib/public-data.ts içine açık select'li bir fonksiyon ekleyin." },
          { name: "@/lib/admin-data", message: "Yönetim verisi genel sayfalarda kullanılamaz." },
          { name: "@/generated/prisma/client", message: "Genel sayfalarda Prisma istemcisini doğrudan kullanmayın." },
        ],
      }],
    },
  },
]);

export default eslintConfig;
