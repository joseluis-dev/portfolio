import { LINK_ICONS, type Lang, type Localized, type MaybeLocalized, type Portfolio, type SkillGroup } from "../../lib/content";
import { iconSvg, type IconName } from "../../lib/icons";
import { isPair, type PairTracker } from "./pairs";

type Child = Node | string | false | null | undefined;
type Props = Record<string, unknown>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) element.addEventListener(name.slice(2), value as EventListener);
    else if (name === "value") (element as unknown as HTMLInputElement).value = String(value);
    else element.setAttribute(name, value === true ? "" : String(value));
  }
  element.append(...children.filter((child): child is Node | string => Boolean(child)));
  return element;
}

export function icon(name: IconName) {
  const template = document.createElement("template");
  template.innerHTML = iconSvg(name);
  return template.content.firstElementChild!;
}

export interface FormContext {
  content: Portfolio;
  source: Lang;
  tracker: PairTracker;
  /** Errores del servidor por ruta (`experience.0.role.es`). */
  errors: Map<string, string>;
  /** Un valor cambió sin alterar la estructura. */
  changed(): void;
  /** Cambió la estructura: hay que volver a dibujar la sección. */
  redraw(): void;
  translate(pairs: Localized[]): void;
  /** Se quitó un elemento: hay que ofrecer deshacerlo, porque no queda copia en ningún sitio. */
  removed(name: string, undo: () => void): void;
}

const LANG_NAME: Record<Lang, string> = { es: "Español", en: "Inglés" };
const emptyPair = (): Localized => ({ es: "", en: "" });
let fieldId = 0;

/** Elementos de lista abiertos. Se recuerdan por objeto para que sigan así al reordenar. */
const opened = new WeakSet<object>();
/** Dónde está cada elemento en pantalla, para devolver el foco después de volver a dibujar. */
const controlsOf = new WeakMap<object, HTMLElement>();
const fieldsOf = new WeakMap<Localized, HTMLElement>();
export const focusPair = (pair: Localized, lang: Lang) =>
  fieldsOf.get(pair)?.querySelector<HTMLElement>(`[lang=${lang}]`)?.focus();

/** Avisos de estado que se actualizan al escribir, sin volver a dibujar. */
let refreshers: (() => void)[] = [];

export const refreshStatuses = () => refreshers.forEach((refresh) => refresh());

interface FieldOptions {
  label: string;
  help?: string;
  multiline?: boolean;
  type?: string;
  lang?: Lang;
  placeholder?: string;
  path: string;
}

export function drawSection(section: string, context: FormContext): Node[] {
  refreshers = [];
  const { content } = context;

  /* ---------- Campos ---------- */

  function field(value: string, set: (value: string) => void, options: FieldOptions) {
    const id = `field-${++fieldId}`;
    const error = context.errors.get(options.path);
    const described = [options.help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ");
    const input = h(options.multiline ? "textarea" : "input", {
      id,
      class: "field",
      type: options.multiline ? undefined : (options.type ?? "text"),
      rows: options.multiline ? 2 : undefined,
      lang: options.lang,
      placeholder: options.placeholder,
      spellcheck: options.lang ? "true" : undefined,
      "data-path": options.path,
      "aria-invalid": error ? "true" : undefined,
      "aria-describedby": described || undefined,
      value,
      oninput: () => {
        set(input.value);
        if (context.errors.delete(options.path)) {
          input.removeAttribute("aria-invalid");
          document.getElementById(`${id}-error`)?.remove();
        }
        context.changed();
      },
    }) as HTMLInputElement | HTMLTextAreaElement;
    return h(
      "div",
      { class: "min-w-0" },
      h("label", { for: id, class: "mb-1.5 block text-sm text-fg-2" }, options.label),
      input,
      options.help && h("p", { id: `${id}-help`, class: "mt-1.5 text-xs leading-relaxed text-fg-3" }, options.help),
      error && h("p", { id: `${id}-error`, class: "mt-1.5 text-xs text-danger" }, error),
    );
  }

  const text = <T extends object, K extends keyof T & string>(target: T, key: K, path: string, label: string, more: Partial<FieldOptions> = {}) =>
    field(String(target[key] ?? ""), (value) => ((target as Record<string, unknown>)[key] = value), {
      label,
      path: `${path}.${key}`,
      ...more,
    });

  /** Los dos idiomas de un texto, uno al lado del otro, con el estado de su traducción. */
  function pair(value: Localized, path: string, label: string, more: Partial<FieldOptions> = {}) {
    const target: Lang = context.source === "es" ? "en" : "es";
    const status = h("span", { class: "text-xs" });
    const button = h(
      "button",
      {
        type: "button",
        class: "inline-flex items-center gap-1 rounded-control text-xs text-link hover:underline disabled:hidden",
        onclick: () => context.translate([value]),
      },
      "Traducir",
      h("span", { class: "sr-only" }, ` «${label}» al ${LANG_NAME[target].toLowerCase()}`),
    );
    const refresh = () => {
      const pending = context.tracker.isPending(value, context.source);
      const review = !pending && context.tracker.needsReview(value);
      status.className = `text-xs ${pending ? "text-wait" : "text-link"}`;
      status.textContent = pending ? "Sin traducir" : review ? "Traducido: revísalo" : "";
      button.disabled = !value[context.source].trim() || (!pending && !review && Boolean(value[target].trim()));
    };
    refresh();
    refreshers.push(refresh);
    const side = (lang: Lang) =>
      field(value[lang], (next) => (value[lang] = next), { label: LANG_NAME[lang], path: `${path}.${lang}`, lang, ...more });
    const element = h(
      "fieldset",
      { class: "min-w-0" },
      h("legend", { class: "sr-only" }, label),
      h(
        "div",
        { class: "mb-1.5 flex min-h-5 items-center gap-3" },
        h("span", { class: "text-sm font-medium", "aria-hidden": "true" }, label),
        status,
        button,
      ),
      h("div", { class: "grid gap-3 lg:grid-cols-2 lg:gap-4" }, side("es"), side("en")),
    );
    fieldsOf.set(value, element);
    return element;
  }

  /* ---------- Listas ---------- */

  const iconButton = (name: IconName, label: string, onclick: () => void, disabled = false) =>
    h("button", { type: "button", class: "icon-button h-8 w-8", "aria-label": label, title: label, disabled, onclick }, icon(name));

  function controls<T extends object>(list: T[], index: number, name: string) {
    const move = (offset: number) => {
      const [item] = list.splice(index, 1);
      list.splice(index + offset, 0, item);
      structure();
      const [up, down] = controlsOf.get(item)!.querySelectorAll("button");
      const [same, opposite] = offset < 0 ? [up, down] : [down, up];
      (same.disabled ? opposite : same).focus();
    };
    const element = h(
      "div",
      { class: "flex shrink-0" },
      iconButton("up", `Subir ${name}`, () => move(-1), index === 0),
      iconButton("down", `Bajar ${name}`, () => move(1), index === list.length - 1),
      iconButton("trash", `Quitar ${name}`, () => {
        const [item] = list.splice(index, 1);
        structure();
        context.removed(name, () => {
          list.splice(index, 0, item);
          structure();
          controlsOf.get(item)?.querySelector<HTMLElement>("button:not(:disabled)")?.focus();
        });
      }),
    );
    controlsOf.set(list[index], element);
    return element;
  }

  function add<T extends object>(list: T[], item: T) {
    list.push(item);
    structure();
    controlsOf.get(item)?.closest("li")?.querySelector<HTMLElement>("input, textarea")?.focus();
  }

  /** Las rutas de los errores dependen de la posición, así que dejan de valer al cambiar una lista. */
  function structure() {
    context.errors.clear();
    context.redraw();
    context.changed();
  }

  const addButton = (label: string, onclick: () => void) =>
    h("button", { type: "button", class: "button mt-4 min-h-9 px-3", onclick }, icon("plus"), label);

  function accordion<T extends object>(
    list: T[],
    path: string,
    options: { title: (item: T) => string; name: string; add: string; create: () => T; body: (item: T, path: string) => Child[] },
  ) {
    return h(
      "div",
      {},
      h(
        "ul",
        { class: "border-t border-line" },
        ...list.map((item, index) => {
          const itemPath = `${path}.${index}`;
          const failed = [...context.errors.keys()].some((key) => key.startsWith(`${itemPath}.`));
          const title = h("span", { class: "truncate" }, options.title(item) || "Sin título");
          refreshers.push(() => (title.textContent = options.title(item) || "Sin título"));
          const details = h(
            "details",
            {
              open: failed || opened.has(item),
              class: "group min-w-0 grow",
              ontoggle: () => (details.open ? opened.add(item) : opened.delete(item)),
            },
            h(
              "summary",
              { class: "flex min-h-14 items-center gap-2.5 rounded-control pr-26 font-medium marker:content-none [&::-webkit-details-marker]:hidden" },
              h("span", { class: "shrink-0 -rotate-90 text-fg-3 transition-transform group-open:rotate-0" }, icon("chevron")),
              title,
            ),
            h("div", { class: "space-y-6 pt-3 pb-8" }, ...options.body(item, itemPath)),
          );
          return h(
            "li",
            { class: "relative border-b border-line" },
            details,
            h("div", { class: "absolute top-3 right-0" }, controls(list, index, `${options.name} ${index + 1}`)),
          );
        }),
      ),
      addButton(options.add, () => {
        const item = options.create();
        opened.add(item);
        add(list, item);
      }),
    );
  }

  function pairList(list: Localized[], path: string, options: { label: string; add: string; multiline?: boolean }) {
    return h(
      "div",
      {},
      h(
        "ul",
        { class: "space-y-5" },
        ...list.map((item, index) =>
          h(
            "li",
            { class: "relative" },
            pair(item, `${path}.${index}`, `${options.label} ${index + 1}`, { multiline: options.multiline }),
            h("div", { class: "absolute -top-1.5 right-0" }, controls(list, index, `${options.label.toLowerCase()} ${index + 1}`)),
          ),
        ),
      ),
      addButton(options.add, () => add(list, emptyPair())),
    );
  }

  /** Lista de textos iguales en ambos idiomas, uno por línea. */
  function lines(list: string[], path: string, label: string, help: string) {
    const failed = [...context.errors].find(([key]) => key.startsWith(`${path}.`));
    if (failed) context.errors.set(path, failed[1]);
    return field(
      list.join("\n"),
      (value) => {
        list.splice(0, list.length, ...value.split("\n").map((line) => line.trim()).filter(Boolean));
        for (const key of context.errors.keys()) if (key.startsWith(`${path}.`)) context.errors.delete(key);
      },
      { label, path, help, multiline: true },
    );
  }

  const row = (...children: Child[]) => h("div", { class: "grid items-start gap-x-4 gap-y-6 sm:grid-cols-2" }, ...children);
  const heading = (title: string, help?: string) =>
    h(
      "div",
      { class: "mb-8" },
      h("h2", { class: "text-2xl font-semibold tracking-tight outline-none", tabindex: "-1" }, title),
      help && h("p", { class: "mt-2 max-w-[65ch] text-sm leading-relaxed text-fg-2" }, help),
    );
  const block = (title: string, ...children: Child[]) =>
    h("section", { class: "mt-14" }, h("h3", { class: "mb-5 text-lg font-semibold tracking-tight" }, title), ...children);
  const stack = (...children: Child[]) => h("div", { class: "space-y-7" }, ...children);

  /* ---------- Secciones ---------- */

  const sections: Record<string, () => Node[]> = {
    profile: () => [
      heading("Perfil"),
      stack(
        row(
          text(content.person, "name", "person", "Nombre en la página"),
          text(content.person, "fullName", "person", "Nombre completo", { help: "Encabeza el CV." }),
        ),
        pair(content.person.headline, "person.headline", "Titular"),
        pair(content.intro, "intro", "Presentación", { multiline: true }),
        row(
          text(content.person, "email", "person", "Correo", { type: "email" }),
          text(content.person, "phone", "person", "Teléfono", { type: "tel", help: "Solo sale en el CV." }),
          text(content.person, "website", "person", "Sitio web del CV", { type: "url" }),
          text(content.person, "photo", "person", "Dirección de la foto", { type: "url" }),
        ),
      ),
    ],

    experience: () => [
      heading("Experiencia", "La página y el CV ordenan los puestos por fecha de inicio, del más reciente al más antiguo."),
      accordion(content.experience, "experience", {
        name: "puesto",
        title: (job) => [job.company, job.role[context.source]].filter(Boolean).join(" · "),
        add: "Añadir puesto",
        create: () => ({
          company: "",
          role: emptyPair(),
          employment: emptyPair(),
          start: "",
          end: null,
          tasks: [emptyPair()],
        }),
        body: (job, path) => {
          const end = field(job.end ?? "", (value) => (job.end = value), { label: "Fin", type: "month", path: `${path}.end`, placeholder: "AAAA-MM" });
          const endInput = end.querySelector("input")!;
          endInput.disabled = job.end === null;
          const current = h("input", {
            type: "checkbox",
            class: "size-4 accent-link",
            checked: job.end === null,
            onchange: () => {
              job.end = current.checked ? null : "";
              endInput.value = "";
              endInput.disabled = current.checked;
              context.changed();
            },
          });
          end.append(h("label", { class: "mt-2.5 flex items-center gap-2 text-sm" }, current, "Sigo en este puesto"));
          return [
            text(job, "company", path, "Empresa"),
            pair(job.role, `${path}.role`, "Puesto"),
            pair(job.employment, `${path}.employment`, "Jornada (opcional)"),
            row(text(job, "start", path, "Inicio", { type: "month", placeholder: "AAAA-MM" }), end),
            pairList(job.tasks, `${path}.tasks`, { label: "Tarea", add: "Añadir tarea", multiline: true }),
          ];
        },
      }),
    ],

    projects: () => [
      heading("Proyectos", "El primero sale destacado. No aparecen en el CV."),
      accordion(content.projects, "projects", {
        name: "proyecto",
        title: (project) => project.title[context.source],
        add: "Añadir proyecto",
        create: () => ({
          title: emptyPair(),
          kind: emptyPair(),
          description: emptyPair(),
          skills: [],
          image: "",
          url: "",
          repo: "",
        }),
        body: (project, path) => [
          pair(project.title, `${path}.title`, "Título"),
          pair(project.kind, `${path}.kind`, "Tipo (opcional)"),
          pair(project.description, `${path}.description`, "Descripción", { multiline: true }),
          lines(project.skills, `${path}.skills`, "Tecnologías", "Una por línea."),
          text(project, "image", path, "Dirección de la captura", { type: "url" }),
          row(
            text(project, "url", path, "Sitio (opcional)", { type: "url" }),
            text(project, "repo", path, "Repositorio (opcional)", { type: "url" }),
          ),
        ],
      }),
    ],

    skills: () => [
      heading("Habilidades", "Cada grupo es un bloque de la columna derecha del CV."),
      accordion<SkillGroup>(content.skills, "skills", {
        name: "grupo",
        title: (group) => group.title[context.source],
        add: "Añadir grupo",
        create: () => ({ title: emptyPair(), items: [] }),
        body: (group, path) => {
          const translated = group.items.some(isPair);
          const toggle = h("input", {
            type: "checkbox",
            class: "size-4 accent-link",
            checked: translated,
            onchange: () => {
              group.items = toggle.checked
                ? group.items.length
                  ? group.items.map((item): MaybeLocalized => (isPair(item) ? item : { es: item, en: item }))
                  : [emptyPair()]
                : group.items.map((item) => (isPair(item) ? item[context.source] || item.es || item.en : item)).filter(Boolean);
              structure();
            },
          });
          return [
            pair(group.title, `${path}.title`, "Nombre del grupo"),
            h("label", { class: "flex items-center gap-2 text-sm" }, toggle, "Los elementos cambian con el idioma"),
            translated
              ? pairList(group.items as Localized[], `${path}.items`, { label: "Elemento", add: "Añadir elemento" })
              : lines(group.items as string[], `${path}.items`, "Elementos", "Uno por línea."),
          ];
        },
      }),
    ],

    education: () => [
      heading("Estudios e intereses"),
      accordion(content.education, "education", {
        name: "estudio",
        title: (study) => study.institution,
        add: "Añadir estudio",
        create: () => ({ institution: "", degree: emptyPair(), note: emptyPair() }),
        body: (study, path) => [
          text(study, "institution", path, "Centro o certificación"),
          pair(study.degree, `${path}.degree`, "Título"),
          pair(study.note, `${path}.note`, "Nota (opcional)", { placeholder: "en curso" }),
        ],
      }),
      block("Intereses", pairList(content.interests, "interests", { label: "Interés", add: "Añadir interés" })),
    ],

    about: () => [
      heading("Acerca de mí", "Solo sale en la página."),
      pairList(content.about, "about", { label: "Párrafo", add: "Añadir párrafo", multiline: true }),
    ],

    contact: () => [
      heading("Contacto y redes"),
      pair(content.contact, "contact", "Mensaje de contacto", { multiline: true }),
      block(
        "Redes",
        accordion(content.links, "links", {
          name: "red",
          title: (link) => link.label,
          add: "Añadir red",
          create: () => ({ icon: "web" as const, label: "", url: "" }),
          body: (link, path) => {
            const id = `field-${++fieldId}`;
            const select = h(
              "select",
              {
                id,
                class: "field",
                onchange: () => {
                  link.icon = select.value as typeof link.icon;
                  context.changed();
                },
              },
              ...LINK_ICONS.map((name) => h("option", { value: name, selected: name === link.icon }, name)),
            );
            return [
              row(
                text(link, "label", path, "Nombre"),
                h("div", {}, h("label", { for: id, class: "mb-1.5 block text-sm text-fg-2" }, "Icono"), select),
              ),
              text(link, "url", path, "Dirección", { type: "url" }),
            ];
          },
        }),
      ),
    ],
  };

  return sections[section]?.() ?? [];
}
