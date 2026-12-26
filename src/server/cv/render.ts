import PDFDocument from "pdfkit";
import { formatPeriod, pick, withoutProtocol, type Lang, type Localized, type Portfolio } from "../../lib/content";
import { fonts } from "./fonts";
import { ENVELOPE, PHONE, BROWSER, type Icon } from "./icons";

/*
 * Reproduce el CV original de Word. Todas las medidas están en puntos y salen del
 * propio PDF: posiciones de las líneas base, interlineados, colores e iconos.
 */
const PAGE = { width: 595.32, height: 841.92, top: 62, bottom: 800 };
const LEFT = { x: 85.1, right: 356.65, text: 102.98, start: 159.86 };
const RIGHT = { x: 392.11, right: 510.2, start: 148.82, ruleStart: 392.65, ruleEnd: 509.4 };
const HEADER = { x: 92.3, name: 62.28, headline: 79.32, contact: 105.74 };

const COLOR = {
  name: "#4472c4",
  heading: "#2e74b5",
  text: "#000000",
  contact: "#5a5a5a",
  link: "#0563c1",
  rule: "#a0a0a0",
};
const LINE = 13.44;
const BODY = 11.04;

const LABEL = {
  experience: { es: "Mi Experiencia:", en: "My Experience:" },
  skills: { es: "Habilidades:", en: "Skills:" },
  education: { es: "Estudios:", en: "Education:" },
  interests: { es: "Intereses:", en: "Interests:" },
} satisfies Record<string, Localized>;

type Font = keyof typeof fonts;
interface Style {
  font: Font;
  size: number;
  color?: string;
  spacing?: number;
}

const STYLE = {
  heading: { font: "bold", size: 14.04, color: COLOR.heading },
  company: { font: "bold", size: 12 },
  label: { font: "bold", size: BODY },
  meta: { font: "italic", size: BODY },
  body: { font: "regular", size: BODY },
} satisfies Record<string, Style>;

export function renderCv(content: Portfolio, lang: Lang): Promise<Buffer> {
  const doc = new PDFDocument({
    size: [PAGE.width, PAGE.height],
    margin: 0,
    bufferPages: true,
    // Sin esto pdfkit carga Helvetica desde el disco aunque no se use.
    font: fonts.regular as unknown as string,
    lang: lang === "es" ? "es-EC" : "en",
    displayTitle: true,
    info: { Title: `${content.person.fullName} - CV`, Author: content.person.fullName },
  });
  for (const [name, data] of Object.entries(fonts)) doc.registerFont(name, data);

  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const apply = (style: Style) =>
    doc
      .font(style.font)
      .fontSize(style.size)
      .fillColor(style.color ?? COLOR.text);

  const widthOf = (text: string, style: Style) => {
    apply(style);
    return doc.widthOfString(text, { characterSpacing: style.spacing ?? 0 });
  };

  const write = (text: string, x: number, y: number, style: Style) => {
    apply(style).text(text, x, y, {
      lineBreak: false,
      baseline: "alphabetic",
      characterSpacing: style.spacing ?? 0,
    });
  };

  const wrap = (text: string, width: number, style: Style) => {
    const lines: string[] = [];
    let line = "";
    const push = (word: string) => {
      const next = line ? `${line} ${word}` : word;
      if (widthOf(next, style) <= width) {
        line = next;
        return;
      }
      if (line) lines.push(line);
      line = "";
      // Una palabra más ancha que la columna se parte para que no invada la otra.
      for (const char of word) {
        if (line && widthOf(line + char, style) > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    };
    for (const word of text.split(/\s+/).filter(Boolean)) push(word);
    if (line) lines.push(line);
    return lines;
  };

  /** Columna que avanza por líneas base y continúa en la página siguiente si no cabe. */
  const column = (start: number) => {
    let page = 0;
    let y = start;
    let fresh = true;
    return {
      /** Baja `gap` puntos y devuelve la línea base; `keep` es el alto que debe caber junto. */
      next(gap: number, keep = 0) {
        if (!fresh) y += gap;
        fresh = false;
        if (y + keep > PAGE.bottom) {
          page += 1;
          if (page >= doc.bufferedPageRange().count) doc.addPage();
          y = PAGE.top;
        }
        doc.switchToPage(page);
        return y;
      },
    };
  };

  const paragraph = (
    flow: ReturnType<typeof column>,
    text: string,
    box: { x: number; right: number },
    style: Style,
    firstGap: number,
  ) => {
    wrap(text, box.right - box.x, style).forEach((line, index) =>
      write(line, box.x, flow.next(index ? LINE : firstGap), style),
    );
  };

  const rule = (x: number, end: number, y: number) =>
    doc.rect(x, y, end - x, 0.95).fill(COLOR.rule);

  const icon = (shape: Icon, x: number, y: number) => {
    doc.save().translate(x - shape.x, y - HEADER.contact);
    for (const path of shape.paths) doc.path(path).fill("#000000", "even-odd");
    doc.restore();
  };

  drawHeader();
  drawExperience();
  drawSidebar();
  doc.end();
  return done;

  function drawHeader() {
    const { person } = content;
    const available = PAGE.width - HEADER.x - 60;
    const fit = (text: string, style: Style) => {
      const width = widthOf(text, style);
      return width > available ? { ...style, size: (style.size * available) / width } : style;
    };
    write(person.fullName, HEADER.x, HEADER.name, fit(person.fullName, { font: "serif", size: 22.25, color: COLOR.name }));
    const headline = person.headline[lang];
    write(headline, HEADER.x, HEADER.headline, fit(headline, { font: "serif", size: 9.96 }));

    const contact: Style = { font: "regular", size: BODY, color: COLOR.contact, spacing: 0.75 };
    const y = HEADER.contact;
    icon(ENVELOPE, ENVELOPE.x, y);
    let x = 111.74;
    write(person.email, x, y, { ...contact, color: COLOR.link });
    const emailWidth = widthOf(person.email, contact);
    doc.rect(x, y + 1.2, emailWidth, 0.72).fill(COLOR.link);
    doc.link(x - 2, y - 10.4, emailWidth + 3, 13.4, `mailto:${person.email}`);
    x += emailWidth;

    if (person.phone) {
      write("–", x + 4.2, y, contact);
      icon(PHONE, x + 12.2, y);
      x += 29.9;
      write(person.phone, x, y, contact);
      x += widthOf(person.phone, contact);
    }

    const website = withoutProtocol(person.website);
    write("–", x + 3.6, y, contact);
    icon(BROWSER, x + 14.35, y);
    x += 32.4;
    write(website, x, y, contact);
    doc.link(x - 2, y - 10.4, widthOf(website, contact) + 3, 13.4, person.website);
  }

  function drawExperience() {
    const flow = column(LEFT.start);
    const jobs = [...content.experience].sort((a, b) => b.start.localeCompare(a.start));
    if (!jobs.length) return;
    const top = flow.next(0);
    write(LABEL.experience[lang], LEFT.x, top, STYLE.heading);
    rule(LEFT.x, LEFT.right, top + 14.04);

    jobs.forEach((job, index) => {
      const box = { x: LEFT.x, right: LEFT.right };
      // La cabecera de un puesto nunca se queda sola al final de una página.
      write(job.company, LEFT.x, flow.next(index ? 28 : 43.56, 70), STYLE.company);
      const role = [job.role[lang], job.employment[lang]].filter(Boolean).join(" · ");
      paragraph(flow, role, box, STYLE.meta, 13.68);
      write(formatPeriod(job, lang), LEFT.x, flow.next(13.32), STYLE.meta);
      job.tasks.forEach((task, taskIndex) => {
        wrap(task[lang], LEFT.right - LEFT.text, STYLE.body).forEach((line, lineIndex) => {
          const y = flow.next(taskIndex || lineIndex ? LINE : 26.5);
          if (!lineIndex) doc.path(`M${LEFT.x + 0.9} ${y - 5.4}L${LEFT.x + 6.9} ${y - 2.75}L${LEFT.x + 0.9} ${y - 0.1}Z`).fill(COLOR.text);
          write(line, LEFT.text, y, STYLE.body);
        });
      });
    });
  }

  function drawSidebar() {
    const flow = column(RIGHT.start);
    const heading = (label: string) => {
      const y = flow.next(29.76, 45);
      write(label, RIGHT.x, y, STYLE.heading);
      rule(RIGHT.ruleStart, RIGHT.ruleEnd, y + 14);
    };
    const entry = (label: string, text: string, first: boolean) => {
      paragraph(flow, label, RIGHT, STYLE.label, first ? 27.94 : LINE * 2);
      if (text) paragraph(flow, text, RIGHT, STYLE.body, LINE);
    };
    const list = (items: string[]) => (items.length ? `${items.join(", ")}.` : "");

    if (content.skills.length) {
      heading(LABEL.skills[lang]);
      content.skills.forEach((group, index) =>
        entry(`${group.title[lang]}:`, list(group.items.map((item) => pick(item, lang))), !index),
      );
    }
    if (content.education.length) {
      heading(LABEL.education[lang]);
      content.education.forEach((study, index) => {
        const note = study.note[lang];
        entry(`${study.institution}:`, note ? `${study.degree[lang]} – (${note}).` : study.degree[lang], !index);
      });
    }
    if (content.interests.length) {
      heading(LABEL.interests[lang]);
      paragraph(flow, list(content.interests.map((item) => item[lang])), RIGHT, STYLE.body, 27.96);
    }
  }
}
