import { PDFParse } from "pdf-parse";

const TAMANO_CHUNK = 900;
const SOLAPE_CHUNK = 150;

/**
 * Descarga un PDF desde una URL, extrae su texto y lo divide en fragmentos.
 *
 * @param url - URL pública del archivo PDF.
 * @param prefijo - Texto identificador (ej. SKU y nombre) para cada fragmento.
 * @returns Lista de fragmentos listos para vectorizar.
 */
async function extraerChunksPdf(url: string, prefijo: string): Promise<string[]> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(`No se pudo descargar el manual (HTTP ${respuesta.status})`);
  }

  const buffer = Buffer.from(await respuesta.arrayBuffer());
  const parser = new PDFParse({ data: buffer });

  try {
    const resultado = await parser.getText();
    const texto = resultado.text.replace(/\s+/g, " ").trim();
    if (!texto) {
      throw new Error("El archivo PDF no contiene texto extraíble");
    }

    return dividirTexto(texto, prefijo);
  } finally {
    await parser.destroy();
  }
}

// --- Internos ---

function dividirTexto(texto: string, prefijo: string): string[] {
  const chunks: string[] = [];
  let inicio = 0;

  while (inicio < texto.length) {
    let fin = Math.min(inicio + TAMANO_CHUNK, texto.length);

    if (fin < texto.length) {
      const ultimoEspacio = texto.lastIndexOf(" ", fin);
      if (ultimoEspacio > inicio) {
        fin = ultimoEspacio;
      }
    }

    const fragmento = texto.slice(inicio, fin).trim();
    if (fragmento) {
      chunks.push(`${prefijo}: ${fragmento}`);
    }

    if (fin >= texto.length) {
      break;
    }

    const sigInicio = fin - SOLAPE_CHUNK;
    const proxEspacio = texto.indexOf(" ", sigInicio);
    inicio = proxEspacio !== -1 && proxEspacio < fin ? proxEspacio + 1 : fin;
  }

  return chunks;
}

export { extraerChunksPdf };
