/** Color de cada tecnología: el de GitHub (Linguist) en los lenguajes y el de la marca en el resto. */
const COLORS: Record<string, string> = {
  html: "#e34c26",
  css: "#663399",
  cssmodules: "#663399",
  javascript: "#f1e05a",
  es6: "#f1e05a",
  typescript: "#3178c6",
  python: "#3572a5",
  php: "#4f5d95",
  java: "#b07219",
  "c++": "#f34b7d",
  "c#": "#178600",
  go: "#00add8",
  rust: "#dea584",
  kotlin: "#a97bff",
  shell: "#89e051",
  astro: "#ff5a03",
  vue: "#41b883",
  angular: "#dd0031",
  svelte: "#ff3e00",
  mysql: "#00758f",
  mariadb: "#c0765a",
  postgresql: "#4169e1",
  mongodb: "#47a248",
  react: "#61dafb",
  reactrouterdom: "#f44250",
  reacthookform: "#ec5990",
  zustand: "#c08457",
  node: "#5fa04e",
  npm: "#cb3837",
  tailwindcss: "#06b6d4",
  springboot: "#6db33f",
  docker: "#2496ed",
  netlify: "#05bdba",
  emailjs: "#ff9a00",
};

/** `ReactJS`, `React.js` y `React` son la misma. Devuelve `undefined` si no tiene color conocido. */
export function techColor(name: string) {
  const key = name.toLowerCase().replace(/[\s._-]/g, "");
  return COLORS[key] ?? COLORS[key.replace(/js$/, "")];
}

/** Tono de cada grupo de habilidades, por orden. */
export const TONES = ["blue", "purple", "green", "amber", "pink"] as const;
