/**
 * The plugin of the vault SDK, wrapped (nuxt.config.ts puts this in its place). It runs the SDK's own
 * plugin and passes everything on, except one case: in development, in a plain browser, on a page
 * under `#/dev/` (see `standalone.ts`) the SDK's `not_in_iframe` is not fatal, and that page starts
 * without the vault. Anywhere else the error is thrown as before.
 */
import { defineNuxtPlugin } from "#app";
import sdkPlugin from "#vault-sdk-plugin";
import { standaloneAllowed } from "./standalone";

export default defineNuxtPlugin(async (nuxtApp) => {
  try {
    return await sdkPlugin(nuxtApp);
  } catch (error) {
    const hasTauri = typeof (window as { __TAURI__?: unknown }).__TAURI__ !== "undefined";
    if (standaloneAllowed({ dev: import.meta.dev, inFrame: window.self !== window.top, hasTauri, hash: window.location.hash })) return {};
    throw error;
  }
});
