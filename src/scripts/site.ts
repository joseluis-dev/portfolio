import "./theme";
import { fromMonths } from "../lib/career";
import { formatMonth, type Lang } from "../lib/content";

const lang = document.documentElement.lang as Lang;

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
  // Solo existe en contextos seguros; sin él queda el enlace de correo.
  if (!navigator.clipboard) continue;
  button.hidden = false;
  const label = button.querySelector("span")!;
  const idle = label.textContent;
  let timer = 0;
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(button.dataset.copy!);
    label.textContent = button.dataset.copied!;
    clearTimeout(timer);
    timer = window.setTimeout(() => (label.textContent = idle), 2500);
  });
}

const career = document.querySelector<HTMLElement>("[data-career]");
if (career) {
  const find = <T extends Element>(selector: string) => career.querySelector<T>(selector)!;
  const plot = find<HTMLElement>("[data-plot]");
  const range = find<HTMLInputElement>("input[type=range]");
  const cursor = find<HTMLElement>("[data-cursor]");
  const month = find<HTMLElement>("[data-month]");
  const companies = find<HTMLElement>("[data-companies]");
  const labels = [...career.querySelectorAll<HTMLElement>("a[data-branch]")];
  const first = Number(career.dataset.first);
  const last = Number(career.dataset.last);
  const today = Number(range.value);

  const show = (value: number) => {
    range.value = String(value);
    const active = new Set(
      labels.filter((label) => Number(label.dataset.from) <= value && value < Number(label.dataset.to)),
    );
    const visible = new Set([...active].map((label) => label.dataset.branch));
    for (const part of career.querySelectorAll<HTMLElement>("[data-branch]")) {
      part.toggleAttribute("data-off", !visible.has(part.dataset.branch));
    }
    career.toggleAttribute("data-inspecting", value !== today);
    cursor.style.left = `${((value - first) / (last - 1 - first)) * 100}%`;
    month.textContent = formatMonth(fromMonths(value), lang);
    range.setAttribute("aria-valuetext", month.textContent);
    companies.textContent = [...active].map((label) => label.dataset.company).join(" + ") || companies.dataset.nobody!;
  };

  range.addEventListener("input", () => show(Number(range.value)));
  plot.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || event.buttons) return;
    const { left, width } = plot.getBoundingClientRect();
    const position = Math.min(1, Math.max(0, (event.clientX - left) / width));
    show(Math.round(first + position * (last - 1 - first)));
  });
  plot.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && document.activeElement !== range) show(today);
  });
  range.addEventListener("blur", () => show(today));
}

/* Marca en el menú la sección que se está leyendo: la última cuyo inicio ya pasó por el tercio superior. */
const tabs = [...document.querySelectorAll<HTMLAnchorElement>("[data-tabs] a")].map((link) => ({
  link,
  section: document.querySelector<HTMLElement>(link.hash)!,
}));
let queued = false;
const markTab = () => {
  queued = false;
  const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? tabs.at(-1) : tabs.findLast(({ section }) => section.getBoundingClientRect().top <= innerHeight / 3);
  for (const tab of tabs) {
    if (tab === current) tab.link.setAttribute("aria-current", "true");
    else tab.link.removeAttribute("aria-current");
  }
};
const queueMark = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(markTab);
};
addEventListener("scroll", queueMark, { passive: true });
addEventListener("resize", queueMark);
markTab();
