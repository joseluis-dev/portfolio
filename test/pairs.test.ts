import { expect, test } from "vitest";
import { PairTracker } from "../src/scripts/admin/pairs";

const setup = () => {
  const pair = { es: "Hola", en: "Hello" };
  const tracker = new PairTracker();
  tracker.sync({ list: [pair] });
  return { pair, tracker };
};

test("cambiar el origen deja el texto pendiente; retocar la traducción, no", () => {
  const { pair, tracker } = setup();
  expect(tracker.isPending(pair, "es")).toBe(false);
  pair.en = "Hi";
  expect(tracker.isPending(pair, "es")).toBe(false);
  pair.en = "Hello";
  pair.es = "Buenas";
  expect(tracker.isPending(pair, "es")).toBe(true);
  pair.en = "Good day";
  expect(tracker.isPending(pair, "es")).toBe(false);
});

test("un texto nuevo está pendiente solo si tiene origen", () => {
  const { tracker } = setup();
  expect(tracker.isPending({ es: "Nuevo", en: "" }, "es")).toBe(true);
  expect(tracker.isPending({ es: "", en: "" }, "es")).toBe(false);
  expect(tracker.isPending({ es: "Nuevo", en: "" }, "en")).toBe(false);
});

test("lo traducido queda por revisar hasta que se guarda y alimenta la memoria", () => {
  const { pair, tracker } = setup();
  pair.es = "Adiós";
  expect(tracker.memory([pair], "es").size).toBe(0);
  tracker.apply(pair, "en", "Goodbye");
  expect(tracker.isPending(pair, "es")).toBe(false);
  expect(tracker.reviewCount([pair])).toBe(1);
  expect(tracker.memory([pair], "es").get("Adiós")).toBe("Goodbye");
  tracker.sync([pair]);
  expect(tracker.reviewCount([pair])).toBe(0);
});
