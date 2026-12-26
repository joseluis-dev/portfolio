import regular from "./fonts/CVSans-Regular.ttf?inline";
import bold from "./fonts/CVSans-Bold.ttf?inline";
import italic from "./fonts/CVSans-Italic.ttf?inline";
import serif from "./fonts/CVSerif-Regular.ttf?inline";

/** Van dentro del bundle: el servidor compilado no depende de rutas de archivos. */
const decode = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");

export const fonts = {
  regular: decode(regular),
  bold: decode(bold),
  italic: decode(italic),
  serif: decode(serif),
};
