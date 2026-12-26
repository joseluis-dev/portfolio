import type { Lang } from "../../lib/content";

/** Un título sin punto final no debe ganarlo al traducirse, ni cambiar la mayúscula o minúscula con la que empieza. */
export function matchShape(source: string, result: string, to: Lang) {
  let text = result.trim();
  if (!/[.!?…:]$/.test(source.trim())) text = text.replace(/\.$/, "");
  const first = source.match(/\p{L}/u)?.[0] ?? "";
  if (/\p{Lu}/u.test(first)) return text.replace(/\p{L}/u, (letter) => letter.toUpperCase());
  // En inglés no se baja nunca: «Spanish» o «I» llevan mayúscula aunque en español no la lleven.
  if (/\p{Ll}/u.test(first) && to === "es" && /^\p{Lu}\p{Ll}/u.test(text)) return text[0].toLowerCase() + text.slice(1);
  return text;
}
