/**
 * Convierte un texto en un identificador limpio apto para URLs amigables.
 *
 * @param texto - Texto base a normalizar.
 * @returns Cadena en minúsculas separada por guiones.
 */
function generarSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export { generarSlug };
