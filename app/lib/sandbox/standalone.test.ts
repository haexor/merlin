import { describe, expect, it } from "vitest";
import { standaloneAllowed } from "./standalone";

/**
 * Outside the vault the SDK refuses to start (`not_in_iframe`) and the whole app stays an error
 * page. In development the pages under `#/dev/` may start without it, so the scene gallery can be
 * looked at in a plain browser. Nothing else may: not in the vault, not in a build.
 */
describe("when the app may start without the vault", () => {
  const open = { dev: true, inFrame: false, hasTauri: false, hash: "#/dev/scenes" };

  it("does so for a page under /dev/ in development, in a plain browser", () => {
    expect(standaloneAllowed(open)).toBe(true);
    expect(standaloneAllowed({ ...open, hash: "#/dev/wasm" })).toBe(true);
  });

  it("does not outside development", () => {
    expect(standaloneAllowed({ ...open, dev: false })).toBe(false);
  });

  it("does not for any other page: the vault stays required there", () => {
    for (const hash of ["", "#/", "#/unit/normalparabel-verschieben", "#/devices", "#/dev"]) expect(standaloneAllowed({ ...open, hash }), hash).toBe(false);
  });

  it("does not inside a frame or in the native window: there the vault must answer", () => {
    expect(standaloneAllowed({ ...open, inFrame: true })).toBe(false);
    expect(standaloneAllowed({ ...open, hasTauri: true })).toBe(false);
  });
});
