/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Correo de la sesión de administración, si la hay. */
    admin: string | null;
  }
}

declare module "*.ttf?inline" {
  const dataUrl: string;
  export default dataUrl;
}
