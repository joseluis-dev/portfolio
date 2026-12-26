import type { Lang, Localized } from "../../lib/content";

export const isPair = (value: unknown): value is Localized =>
  typeof value === "object" && value !== null && "es" in value && "en" in value;

/** Recorre todos los textos con dos idiomas que hay dentro de un valor. */
export function* pairsIn(value: unknown): Generator<Localized> {
  if (isPair(value)) yield value;
  else if (typeof value === "object" && value !== null) for (const child of Object.values(value)) yield* pairsIn(child);
}

/**
 * Sabe qué textos hay que traducir. Compara cada par con la última versión en que sus dos
 * idiomas decían lo mismo: al cargar, al guardar o al traducir.
 */
export class PairTracker {
  #synced = new WeakMap<Localized, Localized>();
  #translated = new WeakSet<Localized>();

  sync(root: unknown) {
    for (const pair of pairsIn(root)) {
      this.#synced.set(pair, { ...pair });
      this.#translated.delete(pair);
    }
  }

  /** Falta la traducción, o cambió el origen y nadie ha tocado el destino. Retocar el destino no cuenta. */
  isPending(pair: Localized, from: Lang) {
    const to = from === "es" ? "en" : "es";
    if (!pair[from].trim()) return false;
    if (!pair[to].trim()) return true;
    const synced = this.#synced.get(pair);
    return Boolean(synced) && pair[from] !== synced![from] && pair[to] === synced![to];
  }

  pending = (root: unknown, from: Lang) => [...pairsIn(root)].filter((pair) => this.isPending(pair, from));

  apply(pair: Localized, to: Lang, text: string) {
    pair[to] = text;
    this.#synced.set(pair, { ...pair });
    this.#translated.add(pair);
  }

  /** Lo puso el modelo y aún no se ha guardado: conviene leerlo. */
  needsReview = (pair: Localized) => this.#translated.has(pair);

  reviewCount = (root: unknown) => [...pairsIn(root)].filter(this.needsReview).length;

  /** Traducciones ya aprobadas, para no traducir dos veces distinto el mismo texto. */
  memory(root: unknown, from: Lang) {
    const to = from === "es" ? "en" : "es";
    const known = new Map<string, string>();
    for (const pair of pairsIn(root)) {
      if (pair[from] && pair[to] && !this.isPending(pair, from)) known.set(pair[from].trim(), pair[to]);
    }
    return known;
  }
}
