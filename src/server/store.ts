import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import seed from "../data/portfolio.json";
import { CV_FILES, LANGS, type Lang, type Portfolio } from "../lib/content";
import { config } from "./config";
import { renderCv } from "./cv/render";
import { portfolioSchema, toFieldErrors, type FieldError } from "./schema";

/*
 * El contenido vive en un único JSON del volumen de datos. Se relee cuando cambia en
 * disco, así que vale tanto guardarlo desde el panel como editarlo a mano. Los PDF
 * salen siempre de la misma revisión del JSON y sustituyen a los anteriores.
 */
export interface Snapshot {
  content: Portfolio;
  revision: string;
}

export class InvalidContentError extends Error {
  constructor(readonly fields: FieldError[]) {
    super("El contenido no es válido");
  }
}
export class StaleRevisionError extends Error {}

const jsonPath = () => join(config.dataDir, "portfolio.json");
const cvPath = (lang: Lang) => join(config.dataDir, CV_FILES[lang]);

let cached: (Snapshot & { stamp: string }) | null = null;
let rejectedStamp = "";
let cvRevision = "";
let queue: Promise<unknown> = Promise.resolve();

/** Las escrituras van de una en una para que JSON y PDF nunca se crucen. */
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

const serialize = (content: Portfolio) => `${JSON.stringify(content, null, 2)}\n`;
const revisionOf = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16);

function parse(data: unknown): Portfolio {
  const result = portfolioSchema.safeParse(data);
  if (!result.success) throw new InvalidContentError(toFieldErrors(result.error));
  return result.data;
}

/**
 * Escribe al lado y renombra: quien lee ve el archivo viejo o el nuevo, nunca uno a medias.
 * El nombre temporal es fijo para que un corte a mitad no deje restos acumulados.
 */
async function replaceFile(path: string, data: string | Buffer) {
  const temporary = `${path}.tmp`;
  try {
    await writeFile(temporary, data, { mode: 0o644 });
    await rename(temporary, path);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

async function stampOf(path: string) {
  try {
    const { mtimeMs, size, ino } = await stat(path);
    return `${mtimeMs}:${size}:${ino}`;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

const fromSeed = (): Snapshot => {
  const content = parse(seed);
  return { content, revision: revisionOf(serialize(content)) };
};

let seeding: Promise<void> | null = null;
const writeSeed = () =>
  (seeding ??= (async () => {
    await mkdir(config.dataDir, { recursive: true });
    await replaceFile(jsonPath(), serialize(parse(seed)));
  })().finally(() => (seeding = null)));

export async function getSnapshot(): Promise<Snapshot> {
  let stamp = await stampOf(jsonPath());
  if (!stamp) {
    await writeSeed();
    stamp = (await stampOf(jsonPath())) ?? "";
  }
  if (cached?.stamp === stamp) return cached;
  if (stamp === rejectedStamp) return cached ?? fromSeed();

  try {
    const content = parse(JSON.parse(await readFile(jsonPath(), "utf8")));
    cached = { content, revision: revisionOf(serialize(content)), stamp };
    return cached;
  } catch (error) {
    // Una edición a mano con errores no tira la página: sigue la última versión buena.
    rejectedStamp = stamp;
    const detail =
      error instanceof InvalidContentError
        ? error.fields.map((field) => `${field.path}: ${field.message}`).join("; ")
        : String(error);
    console.error(`[contenido] ${jsonPath()} no es válido y se ignora. ${detail}`);
    return cached ?? fromSeed();
  }
}

const renderAll = (content: Portfolio) =>
  Promise.all(LANGS.map(async (lang) => [lang, await renderCv(content, lang)] as const));

async function replaceCvs(files: Awaited<ReturnType<typeof renderAll>>) {
  // Hasta terminar no corresponden a ninguna revisión: si algo falla, la próxima descarga los rehace.
  cvRevision = "";
  for (const [lang, data] of files) await replaceFile(cvPath(lang), data);
}

async function refreshCvs({ content, revision }: Snapshot) {
  await replaceCvs(await renderAll(content));
  cvRevision = revision;
}

export function saveContent(data: unknown, baseRevision: string): Promise<Snapshot> {
  const content = parse(data);
  return exclusive(async () => {
    const current = await getSnapshot();
    if (current.revision !== baseRevision) throw new StaleRevisionError();
    // El JSON va el último: es lo que publica el cambio, y si algo falla antes sigue valiendo el anterior.
    await replaceCvs(await renderAll(content));
    const text = serialize(content);
    const revision = revisionOf(text);
    await replaceFile(jsonPath(), text);
    cached = { content, revision, stamp: (await stampOf(jsonPath())) ?? "" };
    cvRevision = revision;
    return { content, revision };
  });
}

/** PDF del idioma pedido, generado de nuevo si el JSON cambió desde el último. */
export async function getCv(lang: Lang): Promise<{ data: Buffer; revision: string }> {
  return exclusive(async () => {
    const snapshot = await getSnapshot();
    const { revision } = snapshot;
    if (cvRevision !== revision) await refreshCvs(snapshot);
    try {
      return { data: await readFile(cvPath(lang)), revision };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      await refreshCvs(snapshot);
      return { data: await readFile(cvPath(lang)), revision };
    }
  });
}
