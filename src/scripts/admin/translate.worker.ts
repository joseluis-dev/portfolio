/*
 * Traducción en el navegador de quien administra, con los modelos y el motor de Firefox (Bergamot).
 * Corre en la CPU con WebAssembly; el servidor solo entrega archivos estáticos.
 *
 * Es un worker clásico porque el motor se carga con `importScripts`. Por eso no puede haber
 * ningún `import` ni `export`: los tipos se nombran en línea y las direcciones llegan en cada petición.
 */
type Lang = import("../../lib/content").Lang;
type TranslateRequest = import("./translator").TranslateRequest;
type TranslateMessage = import("./translator").TranslateMessage;

/** Lo que se usa del motor. Sus objetos viven en la memoria de WebAssembly y se liberan con `delete()`. */
interface Native {
  delete(): void;
}
interface List<T> extends Native {
  push_back(item: T): void;
}
interface Memory extends Native {
  getByteArrayView(): Int8Array;
}
interface Responses extends Native {
  get(index: number): { getTranslatedText(): string };
}
interface Bergamot {
  asm: Record<string, (...args: unknown[]) => unknown>;
  AlignedMemory: new (size: number, alignment: number) => Memory;
  AlignedMemoryList: new () => List<Memory>;
  VectorString: new () => List<string>;
  VectorResponseOptions: new () => List<{ alignment: boolean; html: boolean; qualityScores: boolean }>;
  TranslationModel: new (config: string, model: Memory, shortlist: Memory, vocabs: List<Memory>, quality: null) => Native;
  BlockingService: new (options: { cacheSize: number }) => {
    translate(model: Native, texts: List<string>, options: Native): Responses;
  };
}

declare function importScripts(url: string): void;

// Todo va dentro de una función: el motor es un script clásico que declara globales como `run` y pisaría los de aquí.
(() => {
  const scope = self as unknown as { Module: unknown; onmessage: unknown };
  const send = (message: TranslateMessage) => postMessage(message);

  /* ---------- Descarga ---------- */

  /** Suma lo descargado de varios archivos a la vez. */
  class Download {
    loaded = 0;
    total = 0;
    constructor(private report: (loaded: number, total: number) => void) {}

    async bytes(url: string) {
      const response = await fetch(url);
      if (!response.ok || !response.body) throw new Error(`${response.status} al descargar ${url}`);
      this.total += Number(response.headers.get("Content-Length")) || 0;
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      const reader = response.body.getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        chunks.push(part.value);
        this.loaded += part.value.byteLength;
        this.report(this.loaded, this.total);
      }
      return new Blob(chunks);
    }

    async gzip(url: string) {
      const file = await this.bytes(url);
      const [a, b] = new Uint8Array(await file.slice(0, 2).arrayBuffer());
      // Un proxy puede haberlo servido como `Content-Encoding: gzip`, y entonces ya llega descomprimido.
      if (a !== 0x1f || b !== 0x8b) return file.arrayBuffer();
      return new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
  }

  /* ---------- Motor ---------- */

  /** Funciones de cálculo que Firefox trae integradas; en los demás navegadores se usan las del propio motor. */
  const MATH = {
    int8_prepare_a: "int8PrepareAFallback",
    int8_prepare_b: "int8PrepareBFallback",
    int8_prepare_b_from_transposed: "int8PrepareBFromTransposedFallback",
    int8_prepare_b_from_quantized_transposed: "int8PrepareBFromQuantizedTransposedFallback",
    int8_prepare_bias: "int8PrepareBiasFallback",
    int8_multiply_and_add_bias: "int8MultiplyAndAddBiasFallback",
    int8_select_columns_of_b: "int8SelectColumnsOfBFallback",
  };

  async function startEngine({ script, wasm }: TranslateRequest["engine"], download: Download) {
    const binary = await (await download.bytes(wasm)).arrayBuffer();
    const module = await new Promise<Bergamot>((resolve, reject) => {
      const engine = {
        instantiateWasm(imports: WebAssembly.Imports, accept: (instance: WebAssembly.Instance) => void) {
          const math = Object.entries(MATH).map(([name, own]) => [name, (...args: unknown[]) => (engine as unknown as Bergamot).asm[own](...args)]);
          WebAssembly.instantiate(binary, { ...imports, wasm_gemm: Object.fromEntries(math) }).then(({ instance }) => accept(instance), reject);
          return {};
        },
        onRuntimeInitialized: () => resolve(engine as unknown as Bergamot),
        onAbort: (reason: unknown) => reject(new Error(`El motor se detuvo: ${reason}`)),
      };
      scope.Module = engine;
      importScripts(script);
    });
    return { module, service: new module.BlockingService({ cacheSize: 0 }) };
  }

  const CONFIG = `
beam-size: 1
normalize: 1.0
word-penalty: 0
cpu-threads: 0
gemm-precision: int8shiftAlphaAll
skip-cost: true
alignment: soft
quiet: true
quiet-translation: true
max-length-break: 128
mini-batch-words: 1024
workspace: 128
max-length-factor: 2.0
`;

  async function loadModel(from: Lang, download: Download, engine: ReturnType<typeof startEngine>) {
    const folder = `/models/${from === "es" ? "es-en" : "en-es"}`;
    const [{ module }, ...files] = await Promise.all([
      engine,
      ...["model.bin", "lex.bin", "vocab.spm"].map((name) => download.gzip(`${folder}/${name}.gz`)),
    ]);
    const copy = (data: ArrayBuffer, alignment: number) => {
      const memory = new module.AlignedMemory(data.byteLength, alignment);
      memory.getByteArrayView().set(new Int8Array(data));
      return memory;
    };
    const vocabs = new module.AlignedMemoryList();
    vocabs.push_back(copy(files[2], 64));
    return new module.TranslationModel(CONFIG, copy(files[0], 256), copy(files[1], 64), vocabs, null);
  }

  let engine: ReturnType<typeof startEngine> | null = null;
  const models = new Map<Lang, Promise<Native>>();

  /* ---------- Peticiones ---------- */

  async function run({ id, from, texts, engine: urls }: TranslateRequest) {
    const download = new Download((loaded, total) => send({ type: "loading", id, loaded, total }));
    engine ??= startEngine(urls, download);
    let loading = models.get(from);
    if (!loading) models.set(from, (loading = loadModel(from, download, engine)));
    const [{ module, service }, model] = await Promise.all([engine, loading]);

    // De uno en uno para poder contar el avance; cada texto tarda unas centésimas.
    const results = texts.map((text, index) => {
      const input = new module.VectorString();
      const options = new module.VectorResponseOptions();
      input.push_back(text);
      options.push_back({ alignment: false, html: false, qualityScores: false });
      const responses = service.translate(model, input, options);
      const result = responses.get(0).getTranslatedText();
      for (const native of [input, options, responses]) native.delete();
      send({ type: "progress", id, done: index + 1 });
      return result;
    });
    send({ type: "done", id, texts: results });
  }

  scope.onmessage = ({ data }: MessageEvent<TranslateRequest>) =>
    run(data).catch((error) => send({ type: "error", id: data.id, message: error instanceof Error ? error.message : String(error) }));
})();
