<!--
  A probe for development only (task T129): does WebAssembly run inside the vault, and do workers?
  Since the figure of Merlin is to become a 3D figure it asks the same of WebGL: is there a context,
  does it draw, is the graphics card used or a slow software renderer, how many frames, how many
  canvases at once. Open it in the vault through the dev server. The module is the smallest one there
  is: it exports `add(a, b)`. Nothing here ships: outside development the page is empty.
-->
<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { onMounted, ref } from "vue";

/** `(module (func (export "add") (param i32 i32) (result i32) local.get 0 local.get 1 i32.add))` */
const ADD_MODULE = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00, 0x0a,
  0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b,
]);

interface Probe {
  readonly name: string;
  readonly ok: boolean;
  readonly detail: string;
}

const { t } = useI18n();
const probes = ref<Probe[]>([]);
const dev = import.meta.dev;
const reason = (error: unknown): string => (error instanceof Error ? `${error.name}: ${error.message}` : String(error));

async function wasmOnMainThread(): Promise<Probe> {
  try {
    const { instance } = await WebAssembly.instantiate(ADD_MODULE);
    const add = instance.exports.add as (a: number, b: number) => number;
    return { name: t("dev.wasm.window"), ok: add(2, 3) === 5, detail: `add(2, 3) = ${add(2, 3)}` };
  } catch (error) {
    return { name: t("dev.wasm.window"), ok: false, detail: reason(error) };
  }
}

function worker(): Promise<Probe> {
  const name = t("dev.wasm.worker");
  return new Promise((resolve) => {
    try {
      const code = `self.onmessage = async (event) => { try { const { instance } = await WebAssembly.instantiate(event.data); self.postMessage({ ok: instance.exports.add(20, 22) === 42, detail: 'add(20, 22) = ' + instance.exports.add(20, 22) }); } catch (error) { self.postMessage({ ok: false, detail: String(error) }); } };`;
      const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
      const instance = new Worker(url);
      const timer = setTimeout(() => resolve({ name, ok: false, detail: t("dev.wasm.noAnswer") }), 4000);
      instance.onmessage = (event: MessageEvent<{ ok: boolean; detail: string }>) => {
        clearTimeout(timer);
        instance.terminate();
        resolve({ name, ...event.data });
      };
      instance.onerror = (event) => {
        clearTimeout(timer);
        resolve({ name, ok: false, detail: event.message || t("dev.wasm.workerFailed") });
      };
      instance.postMessage(ADD_MODULE);
    } catch (error) {
      resolve({ name, ok: false, detail: reason(error) });
    }
  });
}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** The checks of WebGL, one canvas for the first four; every line says what it found and why not. */
async function webgl(): Promise<Probe[]> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const gl = canvas.getContext("webgl2");
  if (!gl) return [{ name: t("dev.wasm.webgl2"), ok: false, detail: t("dev.wasm.webglNone") }];
  const probes: Probe[] = [{ name: t("dev.wasm.webgl2"), ok: true, detail: `${String(gl.getParameter(gl.VERSION))}; ${t("dev.wasm.textureSize", { size: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) })}; ${t(gl.getContextAttributes()?.antialias ? "dev.wasm.antialiasOn" : "dev.wasm.antialiasOff")}` }];

  gl.clearColor(1, 0, 0.5, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const pixel = new Uint8Array(4);
  gl.readPixels(32, 32, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  const drew = pixel[0] === 255 && pixel[1] === 0 && Math.abs((pixel[2] ?? 0) - 128) <= 1;
  probes.push({ name: t("dev.wasm.webglDraw"), ok: drew, detail: `${t("dev.wasm.pixel")}: ${[...pixel].join(", ")}` });

  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : t("dev.wasm.rendererHidden");
  probes.push({ name: t("dev.wasm.webglRenderer"), ok: !SOFTWARE_RENDERER.test(renderer), detail: SOFTWARE_RENDERER.test(renderer) ? `${renderer}: ${t("dev.wasm.rendererSoftware")}` : renderer });

  const frames = await new Promise<number>((resolve) => {
    let count = 0;
    const start = performance.now();
    const timer = setTimeout(() => resolve(-1), 3000);
    const tick = (): void => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      count += 1;
      if (performance.now() - start >= 1000) {
        clearTimeout(timer);
        resolve(count);
      } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  probes.push({ name: t("dev.wasm.webglFrames"), ok: frames >= 30, detail: frames < 0 ? t("dev.wasm.noAnswer") : t("dev.wasm.framesPerSecond", { frames }) });

  const more = Array.from({ length: 6 }, () => document.createElement("canvas").getContext("webgl2"));
  const alive = more.filter((context) => context && !context.isContextLost()).length + (gl.isContextLost() ? 0 : 1);
  probes.push({ name: t("dev.wasm.webglMany"), ok: alive === 7, detail: t("dev.wasm.contextsAlive", { alive, total: 7 }) });
  return probes;
}

function framed(): Probe {
  const inFrame = window.parent !== window;
  return { name: t("dev.wasm.frame"), ok: inFrame, detail: inFrame ? t("dev.wasm.frameYes") : t("dev.wasm.frameNo") };
}

onMounted(async () => {
  if (!dev) return;
  probes.value = [framed(), await wasmOnMainThread(), await worker(), ...(await webgl())];
});
</script>

<template>
  <main v-if="dev" class="mx-auto flex max-w-2xl flex-col gap-4 p-6" data-testid="wasm-probe">
    <ShadcnButton as-child variant="ghost" size="sm" class="self-start"><NuxtLink to="/"><ArrowLeft class="size-4" aria-hidden="true" />{{ t("dev.back") }}</NuxtLink></ShadcnButton>
    <h1 class="text-2xl font-semibold">{{ t("dev.wasm.title") }}</h1>
    <p class="text-sm text-muted-foreground">{{ t("dev.wasm.hint") }}</p>
    <ul class="flex flex-col gap-2">
      <li v-for="probe in probes" :key="probe.name" class="rounded-md border border-border bg-card p-3">
        <p class="font-medium">{{ probe.ok ? "✓" : "✗" }} {{ probe.name }}</p>
        <p class="text-sm text-muted-foreground">{{ probe.detail }}</p>
      </li>
    </ul>
  </main>
</template>
