import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { installMemoryStorage } from "./app/lib/sandbox/memoryStorage";

// The plugin of the vault SDK, which the app wraps (app/lib/sandbox/vaultSdkPlugin.ts) so that the pages
// under #/dev/ can start in a plain browser in development.
const sdkPlugin = join(dirname(createRequire(import.meta.url).resolve("@haex-space/vault-sdk/nuxt")), "runtime", "nuxt.plugin.client.mjs");

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devServer: { port: 4014 },
  devtools: { enabled: false },

  extends: ["@haex-space/ui"],

  // Components keep the name of their file: `components/merlin/StarRating.vue` is <StarRating>,
  // not <MerlinStarRating>. The scenes (`components/scene`) are the same: <ScenePlayer>.
  components: [
    { path: "~/components/merlin", pathPrefix: false },
    { path: "~/components/scene", pathPrefix: false },
  ],

  vue: {
    runtimeCompiler: false,
  },

  alias: { "#vault-sdk-plugin": sdkPlugin },

  hooks: {
    "app:resolve"(app) {
      for (const plugin of app.plugins) {
        if (plugin.src === sdkPlugin) plugin.src = fileURLToPath(new URL("./app/lib/sandbox/vaultSdkPlugin.ts", import.meta.url));
      }
    },
  },

  modules: [
    "@nuxt/eslint",
    "shadcn-nuxt",
    "@nuxtjs/i18n",
    "@pinia/nuxt",
    "@nuxtjs/color-mode",
    "@nuxt/icon",
    "@haex-space/vault-sdk/nuxt",
  ],

  colorMode: {
    classSuffix: "",
  },

  css: ["~/assets/css/tailwind.css"],

  ssr: false,

  app: {
    head: {
      script: [
        // Runs before any module: the vault's frame has an opaque origin and reading localStorage
        // throws there (see app/lib/sandbox/memoryStorage.ts).
        { innerHTML: `(${installMemoryStorage.toString()})(window)`, tagPriority: "critical" },
      ],
    },
  },

  imports: {
    dirs: ["composables/**", "stores/**"],
  },

  i18n: {
    strategy: "no_prefix",
    defaultLocale: "de",
    locales: [
      { code: "de", language: "de-DE", isCatchallLocale: true, file: "de.json" },
      { code: "en", language: "en-EN", file: "en.json" },
    ],
    restructureDir: "app/i18n",
    langDir: "locales",
    types: "composition",
  },

  router: {
    options: {
      hashMode: true,
    },
  },

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["@vueuse/core"],
    },
  },
});
