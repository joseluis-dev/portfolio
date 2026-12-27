import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, vi } from "vitest";
import { getCv, getSnapshot, InvalidContentError, saveContent, StaleRevisionError } from "../src/server/store";

const dir = process.env.DATA_DIR!;
const jsonPath = join(dir, "portfolio.json");
const FILES = ["JoseYepezCV-en.pdf", "JoseYepezCV.pdf", "portfolio.json"];
const copy = async () => structuredClone((await getSnapshot()).content);

test("crea el JSON con el contenido inicial la primera vez", async () => {
  const { content } = await getSnapshot();
  expect(JSON.parse(readFileSync(jsonPath, "utf8"))).toEqual(content);
});

test("guardar sustituye el JSON y los dos PDF sin dejar versiones anteriores", async () => {
  const { revision } = await getSnapshot();
  const before = await getCv("es");
  const content = await copy();
  content.person.headline.es = "Otro titular";
  const saved = await saveContent(content, revision);

  expect(saved.revision).not.toBe(revision);
  expect((await getSnapshot()).content.person.headline.es).toBe("Otro titular");
  for (const lang of ["es", "en"] as const) {
    const cv = await getCv(lang);
    expect(cv.revision).toBe(saved.revision);
    expect(cv.data.subarray(0, 5).toString()).toBe("%PDF-");
  }
  expect((await getCv("es")).data.equals(before.data)).toBe(false);
  expect(readdirSync(dir).sort()).toEqual(FILES);
});

test("rechaza guardar encima de un contenido más nuevo", async () => {
  await expect(saveContent(await copy(), "revision-vieja")).rejects.toBeInstanceOf(StaleRevisionError);
});

test("un contenido no válido no toca ningún archivo", async () => {
  const { revision } = await getSnapshot();
  const before = readFileSync(jsonPath, "utf8");
  const content = await copy();
  content.links[0].url = "javascript:alert(1)";
  await expect(async () => saveContent(content, revision)).rejects.toMatchObject({
    fields: [expect.objectContaining({ path: "links.0.url" })],
  });
  await expect(async () => saveContent(null, revision)).rejects.toBeInstanceOf(InvalidContentError);
  expect(readFileSync(jsonPath, "utf8")).toBe(before);
});

test("una edición a mano se publica en caliente, con sus PDF", async () => {
  const { revision } = await getSnapshot();
  const content = await copy();
  content.person.headline.es = "Editado a mano en el servidor";
  writeFileSync(jsonPath, JSON.stringify(content));
  const next = await getSnapshot();
  expect(next.content.person.headline.es).toBe("Editado a mano en el servidor");
  expect(next.revision).not.toBe(revision);
  expect((await getCv("en")).revision).toBe(next.revision);
});

test("un JSON roto a mano deja publicada la última versión buena", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const good = await getSnapshot();
  writeFileSync(jsonPath, "{ roto");
  expect(await getSnapshot()).toEqual(good);
  expect(await getSnapshot()).toEqual(good);
  expect(log).toHaveBeenCalledTimes(1);

  const saved = await saveContent(good.content, good.revision);
  expect(JSON.parse(readFileSync(jsonPath, "utf8"))).toEqual(saved.content);
});

test("dos guardados simultáneos: gana uno y el otro se entera", async () => {
  const { revision } = await getSnapshot();
  const [a, b] = [await copy(), await copy()];
  a.person.headline.es = "A";
  b.person.headline.es = "B";
  const results = await Promise.allSettled([saveContent(a, revision), saveContent(b, revision)]);
  expect(results.map((result) => result.status)).toEqual(["fulfilled", "rejected"]);
  expect((await getSnapshot()).content.person.headline.es).toBe("A");
});

test("si falla la escritura, lo publicado no cambia y se puede reintentar", async () => {
  const { content, revision } = await getSnapshot();
  const next = await copy();
  next.person.headline.es = "Reintento";
  const blocker = join(dir, "JoseYepezCV-en.pdf.tmp");
  mkdirSync(blocker);
  await expect(saveContent(next, revision)).rejects.toThrow();
  expect(await getSnapshot()).toMatchObject({ content, revision });
  rmSync(blocker, { recursive: true, force: true });
  expect((await getCv("es")).revision).toBe(revision);
  expect((await saveContent(next, revision)).content.person.headline.es).toBe("Reintento");
  expect(readdirSync(dir).sort()).toEqual(FILES);
});
