import "../theme";
import type { Lang, Localized, Portfolio } from "../../lib/content";
import { drawSection, focusPair, h, icon, refreshStatuses, type FormContext } from "./form";
import { jsonEditor } from "./json-editor";
import { PairTracker } from "./pairs";
import { translateTexts } from "./translator";

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const editor = $("[data-editor]");
const cvPanel = $("[data-cv]");
const status = $("[data-status]");
const sourceSelect = $<HTMLSelectElement>("[data-source]");
const translateButton = $<HTMLButtonElement>("[data-translate]");
const saveButton = $<HTMLButtonElement>("[data-save]");
const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav] a")];

const initial = JSON.parse($("#initial").textContent!) as { content: Portfolio; revision: string };
let revision = initial.revision;
let saved = JSON.stringify(initial.content);
let busy = false;
/** Texto del editor de JSON que aún no se ha aplicado al formulario. */
let draftJson: string | null = null;

const SOURCE_KEY = "admin-source";
const storedSource = localStorage.getItem(SOURCE_KEY);

const context: FormContext = {
  content: initial.content,
  source: storedSource === "en" ? "en" : "es",
  tracker: new PairTracker(),
  errors: new Map(),
  changed: refresh,
  redraw: draw,
  translate: (pairs) => void run(() => translate(pairs)),
  removed(name, undo) {
    const button = h("button", { type: "button", class: "link", onclick: undo }, "Deshacer");
    say(h("span", {}, `Quitado: ${name}. `, button));
    button.focus();
  },
};
context.tracker.sync(context.content);
sourceSelect.value = context.source;

const isDirty = () => draftJson !== null || JSON.stringify(context.content) !== saved;
const target = (): Lang => (context.source === "es" ? "en" : "es");
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/* ---------- Dibujo ---------- */

/** A qué parte del JSON corresponde cada sección, para los avisos del menú y los errores. */
const SECTION_KEYS: Record<string, (keyof Portfolio)[]> = {
  profile: ["person", "intro"],
  experience: ["experience"],
  projects: ["projects"],
  skills: ["skills"],
  education: ["education", "interests"],
  about: ["about"],
  contact: ["contact", "links"],
};

const currentSection = () => {
  const id = location.hash.slice(1);
  return links.some((link) => link.hash === `#${id}`) ? id : "profile";
};

function draw() {
  const section = currentSection();
  for (const link of links) {
    if (link.hash === `#${section}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  cvPanel.classList.toggle("hidden", section !== "cv");
  editor.classList.toggle("hidden", section === "cv");
  editor.replaceChildren(...(section === "json" ? drawJson() : drawSection(section, context)));
}

function drawJson(): Node[] {
  const apply = h("button", { type: "button", class: "button min-h-8 gap-1 px-2.5", disabled: draftJson === null, onclick: () => applyJson(editor.fail) }, "Aplicar", h("span", { class: "max-sm:sr-only" }, "al formulario"));
  const editor = jsonEditor({
    value: draftJson ?? JSON.stringify(context.content, null, 2),
    oninput(value) {
      draftJson = value;
      apply.disabled = false;
      refresh();
    },
    actions: [apply],
  });
  return [
    h("h2", { class: "text-2xl font-semibold tracking-tight outline-none", tabindex: "-1" }, "JSON"),
    h(
      "p",
      { class: "mt-2 mb-6 max-w-[65ch] text-sm leading-relaxed text-fg-2" },
      "Todo el contenido, tal como se guarda en el servidor. Puedes copiarlo como copia de seguridad o pegar uno completo.",
    ),
    h("label", { for: "json", class: "sr-only" }, "Contenido en JSON"),
    editor.element,
  ];
}

/** Línea del error de `JSON.parse`. Chrome y Firefox la dicen con palabras distintas; Safari no la dice. */
function errorLine(text: string, message: string) {
  const line = /line (\d+)/.exec(message);
  if (line) return Number(line[1]);
  const position = /position (\d+)/.exec(message);
  return position ? text.slice(0, Number(position[1])).split("\n").length : undefined;
}

const SHAPE: (keyof Portfolio)[] = ["person", "intro", "about", "experience", "projects", "skills", "education", "interests", "contact", "links"];

function applyJson(show?: (reason: string, line?: number) => void) {
  if (draftJson === null) return true;
  const fail = (reason: string, line?: number) => {
    if (show) show(reason, line);
    else say(reason, "danger");
    return false;
  };
  let next: Portfolio;
  try {
    next = JSON.parse(draftJson);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const line = errorLine(draftJson, reason);
    return fail(line ? `El JSON no se puede leer. Revisa la línea ${line}: ${reason}` : `El JSON no se puede leer: ${reason}`, line);
  }
  const missing = SHAPE.filter((key) => next?.[key] === undefined || next[key] === null);
  if (missing.length) return fail(`Faltan estas claves: ${missing.join(", ")}.`);
  const previous = context.content;
  context.content = next;
  try {
    // Dibujar cada sección comprueba que la estructura es la que espera el formulario.
    for (const section of Object.keys(SECTION_KEYS)) drawSection(section, context);
  } catch {
    context.content = previous;
    return fail("La estructura no es la esperada. Compárala con la del contenido actual.");
  }
  draftJson = null;
  context.errors.clear();
  context.tracker.sync(next);
  draw();
  refresh();
  return true;
}

/* ---------- Barra de guardado ---------- */

function say(message: string | Node, tone: "neutral" | "wait" | "danger" | "ok" = "neutral") {
  const color = { neutral: "text-fg-2", wait: "text-wait", danger: "text-danger", ok: "text-open" }[tone];
  const symbol = tone === "danger" ? icon("alert") : tone === "ok" ? icon("check") : tone === "wait" ? h("span", { class: "block size-2 rounded-full bg-wait" }) : null;
  const line = h("span", { class: `flex items-center gap-2 ${color}` }, symbol && h("span", { class: "shrink-0" }, symbol), h("span", {}, message));
  status.replaceChildren(line);
}

function refresh() {
  refreshStatuses();
  for (const link of links) {
    const keys = SECTION_KEYS[link.hash.slice(1)] ?? [];
    const root = keys.map((key) => context.content[key]);
    const errors = [...context.errors.keys()].filter((path) => keys.some((key) => path.split(".")[0] === key)).length;
    const missing = context.tracker.pending(root, context.source).length;
    const [count, label, color] = errors
      ? [errors, "por corregir", "text-danger"]
      : missing
        ? [missing, "sin traducir", "text-wait"]
        : [context.tracker.reviewCount(root), "por revisar", "text-link"];
    const badge = link.querySelector<HTMLElement>("[data-badge]")!;
    badge.textContent = count ? String(count) : "";
    badge.title = count ? `${plural(count, "texto", "textos")} ${label}` : "";
    badge.className = `counter ${color}`;
  }
  const pending = context.tracker.pending(context.content, context.source).length;
  const dirty = isDirty();
  sourceSelect.disabled = busy;
  translateButton.disabled = busy || !pending;
  saveButton.disabled = busy || !dirty;
  saveButton.textContent = pending ? "Guardar sin traducir" : "Guardar y publicar";
  // El paso que toca es el botón relleno: traducir mientras falte algo y, después, publicar.
  translateButton.classList.toggle("button-solid", pending > 0);
  translateButton.classList.toggle("button-act", pending > 0);
  saveButton.classList.toggle("button-solid", !pending);
  if (busy) return;
  if (pending) say(`${plural(pending, "texto", "textos")} sin traducir al ${target() === "en" ? "inglés" : "español"}`, "wait");
  else if (dirty) say("Cambios sin guardar", "wait");
  else say("Todo guardado", "ok");
}

/** Bloquea la edición mientras se traduce o se guarda, para no perder lo que se escriba entretanto. */
async function run(task: () => Promise<unknown>) {
  if (busy) return;
  busy = true;
  editor.inert = true;
  refresh();
  try {
    await task();
  } finally {
    release();
  }
}

function release() {
  busy = false;
  editor.inert = false;
}

async function translate(pairs: Localized[]) {
  const [from, to] = [context.source, target()];
  const memory = context.tracker.memory(context.content, from);
  const unknown: Localized[] = [];
  for (const pair of pairs) {
    const known = context.tracker.needsReview(pair) ? undefined : memory.get(pair[from].trim());
    if (known) context.tracker.apply(pair, to, known);
    else unknown.push(pair);
  }
  try {
    if (unknown.length) {
      say("Preparando el traductor…");
      const texts = await translateTexts(unknown.map((pair) => pair[from].trim()), from, (progress) => {
        if (progress.phase === "translating") say(`Traduciendo ${progress.done} de ${progress.count}…`);
        else say(`Descargando el traductor: ${Math.round(progress.loaded / 1e6)} de ${Math.round(progress.total / 1e6)} MB`);
      });
      unknown.forEach((pair, index) => context.tracker.apply(pair, to, texts[index]));
    }
    draw();
    release();
    refresh();
    if (pairs.length === 1) focusPair(pairs[0], to);
    const reviewed = pairs.length === 1 ? "Revísalo" : "Revísalos";
    say(`${plural(pairs.length, "texto traducido", "textos traducidos")}. ${reviewed} antes de publicar.`, "ok");
  } catch (error) {
    console.error(error);
    draw();
    release();
    refresh();
    say("No se pudo traducir. Comprueba la conexión e inténtalo de nuevo, o escribe la traducción a mano.", "danger");
  }
}

async function save() {
  if (!applyJson()) {
    release();
    return refreshKeeping();
  }
  say("Guardando y generando los PDF…");

  let response: Response;
  let body: { content?: Portfolio; revision?: string; fields?: { path: string; message: string }[] } = {};
  try {
    response = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: context.content, revision }),
    });
    body = await response.json().catch(() => ({}));
  } catch {
    release();
    refresh();
    return say("No hay conexión con el servidor. Tus cambios siguen aquí: inténtalo de nuevo.", "danger");
  }
  release();

  if (response.ok) {
    revision = body.revision!;
    // El servidor recorta espacios: el formulario pasa a mostrar justo lo publicado.
    context.content = body.content!;
    saved = JSON.stringify(context.content);
    context.errors.clear();
    context.tracker.sync(context.content);
    draw();
    refresh();
    return say("Publicado. La página y los dos CV ya están actualizados.", "ok");
  }
  if (response.status === 422) {
    context.errors = new Map(body.fields!.map(({ path, message }) => [path, message]));
    refresh();
    showFirstError();
    return say(`${plural(context.errors.size, "campo necesita", "campos necesitan")} corrección. No se ha guardado nada.`, "danger");
  }
  refresh();
  if (response.status === 401) return say(loginLink(), "danger");
  if (response.status === 409) return say("El contenido cambió en otra ventana. Copia lo que necesites y recarga la página.", "danger");
  say("El servidor no pudo guardar. Lo publicado no ha cambiado: inténtalo de nuevo.", "danger");
}

/** Vuelve a activar la barra sin borrar el mensaje de error que ya muestra. */
function refreshKeeping() {
  const nodes = [...status.childNodes];
  refresh();
  status.replaceChildren(...nodes);
}

const loginLink = () =>
  h(
    "span",
    {},
    "La sesión caducó. ",
    h("a", { href: "/admin/login", target: "_blank", class: "link" }, "Entra en otra pestaña"),
    " y vuelve a guardar aquí.",
  );

function showFirstError() {
  const [path] = context.errors.keys();
  const key = path.split(".")[0] as keyof Portfolio;
  const section = Object.keys(SECTION_KEYS).find((id) => SECTION_KEYS[id].includes(key));
  if (section && section !== currentSection()) history.replaceState(null, "", `#${section}`);
  draw();
  const field =
    editor.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`) ??
    editor.querySelector<HTMLElement>('[aria-invalid="true"]');
  field?.focus();
}

/* ---------- Eventos ---------- */

saveButton.addEventListener("click", () => void run(save));
translateButton.addEventListener("click", () => {
  if (applyJson()) context.translate(context.tracker.pending(context.content, context.source));
});
sourceSelect.addEventListener("change", () => {
  context.source = sourceSelect.value as Lang;
  localStorage.setItem(SOURCE_KEY, context.source);
  draw();
  refresh();
});
addEventListener("hashchange", () => {
  // Al salir del editor de JSON se aplica lo escrito; si no, pisaría después lo que se cambie en el formulario.
  if (currentSection() !== "json" && !applyJson()) {
    history.replaceState(null, "", "#json");
    return;
  }
  draw();
  scrollTo(0, 0);
  document.querySelector<HTMLElement>("#main h2:not(.hidden *)")?.focus({ preventScroll: true });
});
addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    if (!saveButton.disabled) void run(save);
  }
});
addEventListener("beforeunload", (event) => {
  if (isDirty()) event.preventDefault();
});

draw();
refresh();
