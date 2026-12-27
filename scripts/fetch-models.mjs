/**
 * Descarga en `public/models/` los modelos de traducción de Firefox (Mozilla, MPL-2.0).
 *
 *     node scripts/fetch-models.mjs
 *
 * Solo hace falta para actualizarlos: los archivos viajan con el repositorio.
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { gzipSync, zstdDecompressSync } from "node:zlib";

const RECORDS = "https://firefox.settings.services.mozilla.com/v1/buckets/main/collections/translations-models-v2/records";
const FILES = "https://firefox-settings-attachments.cdn.mozilla.net/";
const NAMES = { model: "model.bin", lex: "lex.bin", vocab: "vocab.spm" };

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} en ${url}`);
  return response;
}

const { data } = await (await get(RECORDS)).json();
for (const [from, to] of [["es", "en"], ["en", "es"]]) {
  const candidates = data.filter((record) => record.sourceLanguage === from && record.targetLanguage === to && !record.filter_expression);
  const version = candidates.map((record) => record.version).sort((a, b) => b.localeCompare(a, "en", { numeric: true }))[0];
  const folder = new URL(`../public/models/${from}-${to}/`, import.meta.url);
  await mkdir(folder, { recursive: true });
  for (const [type, name] of Object.entries(NAMES)) {
    const record = candidates.find((item) => item.version === version && item.fileType === type);
    if (!record) throw new Error(`Falta «${type}» en ${from}-${to} ${version}`);
    const packed = Buffer.from(await (await get(FILES + record.attachment.location)).arrayBuffer());
    if (sha256(packed) !== record.attachment.hash) throw new Error(`Suma incorrecta: ${record.name}`);
    // El navegador descomprime gzip por sí solo; zstd todavía no en todos.
    const file = gzipSync(zstdDecompressSync(packed), { level: 9 });
    await writeFile(new URL(`${name}.gz`, folder), file);
    console.log(`${from}-${to} ${version} ${name}.gz ${(file.length / 1e6).toFixed(1)} MB`);
  }
}
