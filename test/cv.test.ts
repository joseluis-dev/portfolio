import { expect, test } from "vitest";
import seed from "../src/data/portfolio.json";
import { renderCv } from "../src/server/cv/render";
import { portfolioSchema } from "../src/server/schema";

const content = portfolioSchema.parse(seed);
const pages = (pdf: Buffer) => pdf.toString("latin1").match(/\/Type \/Page\b/g)?.length;

test.each(["es", "en"] as const)("el CV inicial cabe en una página (%s)", async (lang) => {
  expect(pages(await renderCv(content, lang))).toBe(1);
});

test("con mucha más experiencia pasa a otra página en vez de cortarse", async () => {
  const long = { ...content, experience: Array.from({ length: 6 }, () => content.experience).flat() };
  const count = pages(await renderCv(long, "es"))!;
  expect(count).toBeGreaterThan(1);
  expect(count).toBeLessThan(10);
});
