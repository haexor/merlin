/**
 * Whether the app may start without the vault. Outside it the SDK throws `not_in_iframe` and the
 * whole app stays an error page, so a page that needs no vault cannot be looked at in a plain
 * browser. In development the pages under `#/dev/` (the scene gallery, the WebAssembly probe) are
 * allowed to start anyway. Every other page, a frame, the native window and every build keep
 * requiring the vault, as before.
 */
export interface StartContext {
  readonly dev: boolean;
  /** `window.self !== window.top`. */
  readonly inFrame: boolean;
  /** The native window (`window.__TAURI__`). */
  readonly hasTauri: boolean;
  /** `location.hash`; the app routes by hash. */
  readonly hash: string;
}

export const standaloneAllowed = ({ dev, inFrame, hasTauri, hash }: StartContext): boolean => dev && !inFrame && !hasTauri && hash.startsWith("#/dev/");
