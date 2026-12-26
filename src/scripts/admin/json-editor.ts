import { h, icon } from "./form";

/** Cadena (con los dos puntos si es una clave), número, palabra reservada, puntuación, espacio o resto. */
const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b)|[{}[\],:\s]+|[^{}[\],:\s"]+|"/g;

/** Una línea de JSON en trozos con su clase. Las cadenas de JSON nunca pasan de una línea a otra. */
export function tokenize(line: string): [text: string, kind: string][] {
  return [...line.matchAll(TOKEN)].flatMap(([text, string, colon, constant]): [string, string][] => {
    if (string !== undefined) return colon ? [[string, "code-key"], [colon, ""]] : [[string, "code-string"]];
    if (constant !== undefined) return [[text, "code-constant"]];
    return [[text, /^[{}[\],:\s]+$/.test(text) ? "" : "code-bad"]];
  });
}

const drawLine = (line: string) =>
  h("span", { class: "code-line" }, ...tokenize(line).map(([text, kind]) => (kind ? h("span", { class: kind }, text) : text)));

interface Options {
  value: string;
  oninput(value: string): void;
  actions: Node[];
}

/** Editor de JSON con el aspecto de un archivo en GitHub: cabecera, números de línea y sintaxis en color. */
export function jsonEditor({ value, oninput, actions }: Options) {
  const code = h("pre", { "aria-hidden": "true" });
  const stats = h("span", { class: "text-xs text-fg-2 tabular-nums max-sm:hidden" });
  const message = h("p", { class: "border-t border-edge bg-danger-soft px-4 py-2.5 text-sm text-danger empty:hidden", role: "alert" });
  const area = h("textarea", { id: "json", spellcheck: "false", autocapitalize: "off", autocomplete: "off", value });

  const paint = () => {
    const lines = area.value.split("\n");
    code.replaceChildren(...lines.map(drawLine));
    const size = new TextEncoder().encode(area.value).length / 1024;
    stats.textContent = `${lines.length} líneas · ${size.toLocaleString("es", { maximumFractionDigits: 1 })} KB`;
  };
  area.addEventListener("input", () => {
    message.textContent = "";
    paint();
    oninput(area.value);
  });
  paint();

  const copyLabel = h("span", { "aria-live": "polite" }, "Copiar");
  let timer = 0;
  const copy = h(
    "button",
    {
      type: "button",
      class: "button min-h-8 px-2.5",
      // Solo existe en contextos seguros; sin él se puede seleccionar y copiar a mano.
      hidden: !navigator.clipboard,
      onclick: async () => {
        await navigator.clipboard.writeText(area.value);
        copyLabel.textContent = "Copiado";
        clearTimeout(timer);
        timer = window.setTimeout(() => (copyLabel.textContent = "Copiar"), 2000);
      },
    },
    icon("copy"),
    copyLabel,
  );

  const element = h(
    "div",
    { class: "rounded-panel border border-edge focus-within:border-link" },
    h(
      "div",
      { class: "sticky top-[6.75rem] z-[5] overflow-hidden rounded-t-panel border-b border-edge bg-surface md:top-14" },
      h(
        "div",
        { class: "flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2" },
        h("span", { class: "text-fg-2" }, icon("code")),
        h("span", { class: "text-sm font-semibold" }, "portfolio.json"),
        stats,
        h("span", { class: "ml-auto flex gap-2" }, copy, ...actions),
      ),
      message,
    ),
    h("div", { class: "code-editor overflow-hidden rounded-b-panel" }, code, area),
  );

  return {
    element,
    /** Muestra el error y, si se sabe en qué línea está, la marca y la trae a la vista. */
    fail(reason: string, line?: number) {
      message.textContent = reason;
      const target = line === undefined ? undefined : code.children[line - 1];
      target?.setAttribute("data-error", "");
      target?.scrollIntoView({ block: "center" });
    },
  };
}
