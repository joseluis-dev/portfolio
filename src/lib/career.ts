import type { Job } from "./content";

/** Meses desde el año 0: la unidad del eje del grafo. */
export const toMonths = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
};
export const fromMonths = (months: number) =>
  `${Math.floor(months / 12)}-${String((months % 12) + 1).padStart(2, "0")}`;

export const currentMonth = (now = new Date()) => now.getUTCFullYear() * 12 + now.getUTCMonth();

export interface Branch<T> {
  job: T;
  index: number;
  from: number;
  /** Primer mes en el que ya no está. En un puesto activo es el borde derecho. */
  to: number;
  active: boolean;
}

/** Puestos del más reciente al más antiguo, con su tramo en meses. */
export function toBranches<T extends Pick<Job, "start" | "end">>(jobs: T[], now = currentMonth()): Branch<T>[] {
  return [...jobs]
    .sort((a, b) => b.start.localeCompare(a.start))
    .map((job, index) => {
      const from = toMonths(job.start);
      const active = !job.end || toMonths(job.end) >= now;
      return { job, index, from, to: active ? Math.max(now + 1, from + 1) : toMonths(job.end!) + 1, active };
    });
}

export const overlap = <T>(a: Branch<T>, b: Branch<T>) => a !== b && a.from < b.to && b.from < a.to;

/** Cloudinary entrega el formato y el ancho pedidos; las demás direcciones quedan igual. */
export const sized = (url: string, width: number) =>
  url.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
