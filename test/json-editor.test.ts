import { expect, test } from "vitest";
import { tokenize } from "../src/scripts/admin/json-editor";

test.each([
  ['  "name": "José \\"Pepe\\"",', ["code-key", "", "code-string", ""]],
  ['"start": null, "n": -1.5e3, "ok": true', ["code-key", "code-constant", "code-key", "code-constant", "code-key", "code-constant"]],
  ['  "roto', ["", "code-bad", "code-bad"]],
  ["nulo", ["code-bad"]],
])("colorea %s", (line, kinds) => {
  const tokens = tokenize(line);
  // Nunca puede faltar ni sobrar texto: las dos capas del editor deben coincidir.
  expect(tokens.map(([text]) => text).join("")).toBe(line);
  const found = tokens.map(([, kind]) => kind);
  expect(kinds.includes("") ? found : found.filter(Boolean)).toEqual(expect.arrayContaining(kinds));
});

test("no pierde ni un carácter, sea lo que sea", () => {
  for (const line of ['{"a":[1,2,{"b":"\\\\"}]}', '"a" : ñ-- 12abc "', "", "\t'x' // nota", '"\\']) {
    expect(tokenize(line).map(([text]) => text).join("")).toBe(line);
  }
});
