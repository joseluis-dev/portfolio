import script from "@browsermt/bergamot-translator/worker/bergamot-translator-worker.js?url";
import wasm from "@browsermt/bergamot-translator/worker/bergamot-translator-worker.wasm?url";
import type { Lang } from "../../lib/content";
import { matchShape } from "./shape";

export interface TranslateRequest {
  id: number;
  from: Lang;
  texts: string[];
  engine: { script: string; wasm: string };
}
export type TranslateMessage =
  | { type: "loading"; id: number; loaded: number; total: number }
  | { type: "progress"; id: number; done: number }
  | { type: "done"; id: number; texts: string[] }
  | { type: "error"; id: number; message: string };

export type Progress =
  | { phase: "loading"; loaded: number; total: number }
  | { phase: "translating"; done: number; count: number };

/** Tras este tiempo sin uso se cierra el worker y se libera la memoria del modelo. */
const IDLE_MS = 2 * 60_000;
/** Sin ninguna señal durante este tiempo se da por colgado (descarga atascada, motor bloqueado). */
const STALLED_MS = 2 * 60_000;
/** Direcciones absolutas: el worker las resolvería respecto a su propio archivo. */
const engine = { script: new URL(script, location.href).href, wasm: new URL(wasm, location.href).href };

let worker: Worker | null = null;
let idle = 0;
let nextId = 0;

function stop() {
  worker?.terminate();
  worker = null;
}

export function translateTexts(texts: string[], from: Lang, onProgress: (progress: Progress) => void) {
  clearTimeout(idle);
  // El worker, y con él el modelo, solo se descarga la primera vez que se pide una traducción.
  const current = (worker ??= new Worker(new URL("./translate.worker.ts", import.meta.url)));
  const id = ++nextId;

  return new Promise<string[]>((resolve, reject) => {
    let watchdog = 0;
    const watch = () => {
      clearTimeout(watchdog);
      watchdog = window.setTimeout(() => fail(new Error("El traductor no responde")), STALLED_MS);
    };
    const finish = () => {
      clearTimeout(watchdog);
      current.removeEventListener("message", onMessage);
      current.removeEventListener("error", onError);
      idle = window.setTimeout(stop, IDLE_MS);
    };
    const fail = (error: Error) => {
      finish();
      stop();
      reject(error);
    };
    const onError = (event: ErrorEvent) => fail(new Error(event.message || "No se pudo iniciar el traductor"));
    const onMessage = ({ data }: MessageEvent<TranslateMessage>) => {
      if (data.id !== id) return;
      watch();
      if (data.type === "loading") onProgress({ phase: "loading", loaded: data.loaded, total: data.total });
      if (data.type === "progress") onProgress({ phase: "translating", done: data.done, count: texts.length });
      if (data.type === "done") {
        finish();
        resolve(data.texts.map((text, index) => matchShape(texts[index], text, from === "es" ? "en" : "es")));
      }
      // Se cierra el worker para que el siguiente intento empiece de cero.
      if (data.type === "error") fail(new Error(data.message));
    };
    current.addEventListener("message", onMessage);
    current.addEventListener("error", onError);
    watch();
    current.postMessage({ id, from, texts, engine } satisfies TranslateRequest);
  });
}
