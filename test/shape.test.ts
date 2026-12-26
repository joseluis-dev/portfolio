import { expect, test } from "vitest";
import { matchShape } from "../src/scripts/admin/shape";

test.each([
  ["Trabajo en equipo", "teamwork.", "en", "Teamwork"],
  ["Lideré un equipo.", "I led a team.", "en", "I led a team."],
  ["español e inglés", "Spanish and English", "en", "Spanish and English"],
  ["in progress", "En progreso", "es", "en progreso"],
  ["npm and Git", "NPM y Git", "es", "NPM y Git"],
  ["4 years", "4 años", "es", "4 años"],
] as const)("«%s» conserva su forma", (source, result, to, expected) => {
  expect(matchShape(source, result, to)).toBe(expected);
});
