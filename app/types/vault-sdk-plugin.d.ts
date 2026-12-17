/** The plugin of the vault SDK, reached through the alias in nuxt.config.ts. */
declare module "#vault-sdk-plugin" {
  import type { NuxtApp } from "#app";
  const plugin: (nuxtApp: NuxtApp) => Promise<{ provide?: Record<string, unknown> }>;
  export default plugin;
}
