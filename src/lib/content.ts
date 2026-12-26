export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];

export type Localized = Record<Lang, string>;
/** Un texto igual en ambos idiomas se guarda como cadena simple. */
export type MaybeLocalized = string | Localized;

export const LINK_ICONS = ["github", "linkedin", "whatsapp", "telegram", "facebook", "email", "web"] as const;
export type LinkIcon = (typeof LINK_ICONS)[number];

export interface Job {
  company: string;
  role: Localized;
  employment: Localized;
  /** `AAAA-MM` */
  start: string;
  /** `AAAA-MM`, o `null` si sigue en curso. */
  end: string | null;
  tasks: Localized[];
}

export interface Project {
  title: Localized;
  kind: Localized;
  description: Localized;
  skills: string[];
  image: string;
  url: string;
  repo: string;
}

export interface SkillGroup {
  title: Localized;
  items: MaybeLocalized[];
}

export interface Study {
  institution: string;
  degree: Localized;
  note: Localized;
}

export interface Portfolio {
  person: {
    name: string;
    fullName: string;
    headline: Localized;
    email: string;
    phone: string;
    website: string;
    photo: string;
  };
  intro: Localized;
  about: Localized[];
  experience: Job[];
  projects: Project[];
  skills: SkillGroup[];
  education: Study[];
  interests: Localized[];
  contact: Localized;
  links: { icon: LinkIcon; label: string; url: string }[];
}

export const pick = (text: MaybeLocalized, lang: Lang) => (typeof text === "string" ? text : text[lang]);

/** Nombres públicos de los PDF. El español conserva la dirección que ya circula. */
export const CV_FILES: Record<Lang, string> = { es: "JoseYepezCV.pdf", en: "JoseYepezCV-en.pdf" };

const MONTHS: Record<Lang, string[]> = {
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sept", "Oct", "Nov", "Dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const PRESENT: Localized = { es: "Presente", en: "Present" };

export function formatMonth(value: string, lang: Lang) {
  const [year, month] = value.split("-");
  return `${MONTHS[lang][Number(month) - 1]} ${year}`;
}

export const formatPeriod = (job: Pick<Job, "start" | "end">, lang: Lang) =>
  `${formatMonth(job.start, lang)} – ${job.end ? formatMonth(job.end, lang) : PRESENT[lang]}`;

export const withoutProtocol = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
