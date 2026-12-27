import { z } from "zod";
import { LINK_ICONS, type Portfolio } from "../lib/content";

const text = (max: number) => z.string().trim().min(1, "Falta este texto").max(max, `Máximo ${max} caracteres`);
const localized = (max: number) => z.strictObject({ es: text(max), en: text(max) });
const optionalLocalized = (max: number) =>
  z.strictObject({ es: z.string().trim().max(max), en: z.string().trim().max(max) });

/** Solo http(s): una dirección `javascript:` guardada acabaría en un enlace público. */
const url = z.url({ protocol: /^https?$/, error: "Escribe una dirección completa, con https://" }).max(500);
const optionalUrl = z.union([z.literal(""), url], { error: "Escribe una dirección completa, con https://, o déjalo vacío" });
const month = z.string().regex(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/, "Usa el formato AAAA-MM");

const job = z
  .strictObject({
    company: text(120),
    role: localized(160),
    employment: optionalLocalized(80),
    start: month,
    end: month.nullable(),
    tasks: z.array(localized(600)).min(1, "Añade al menos una tarea").max(20),
  })
  .refine((value) => !value.end || value.end >= value.start, {
    path: ["end"],
    error: "La fecha de fin es anterior a la de inicio",
  });

export const portfolioSchema = z.strictObject({
  person: z.strictObject({
    name: text(80),
    fullName: text(80),
    headline: localized(120),
    email: z.email("Escribe un correo válido").max(120),
    phone: z.string().trim().max(40),
    website: url,
    photo: optionalUrl,
  }),
  intro: localized(800),
  about: z.array(localized(1500)).max(12),
  experience: z.array(job).max(30),
  projects: z
    .array(
      z.strictObject({
        title: localized(120),
        kind: optionalLocalized(80),
        description: localized(1000),
        skills: z.array(text(60)).max(20),
        image: optionalUrl,
        url: optionalUrl,
        repo: optionalUrl,
      }),
    )
    .max(40),
  skills: z
    .array(
      z.strictObject({
        title: localized(80),
        items: z.array(z.union([text(80), localized(80)])).max(40),
      }),
    )
    .max(12),
  education: z
    .array(z.strictObject({ institution: text(120), degree: localized(200), note: optionalLocalized(80) }))
    .max(20),
  interests: z.array(localized(80)).max(20),
  contact: localized(800),
  links: z.array(z.strictObject({ icon: z.enum(LINK_ICONS), label: text(40), url })).max(12),
}) satisfies z.ZodType<Portfolio>;

export interface FieldError {
  path: string;
  message: string;
}

export const toFieldErrors = (error: z.ZodError): FieldError[] =>
  error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
