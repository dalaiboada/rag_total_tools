import { CohereEmbeddings } from "@/adapters";
import { config } from "@/config";
import { ErrorApi } from "@/utils/error-api";

import type { AdapterEmbeddings, Vector } from "@/adapters";

let adapterDefecto: AdapterEmbeddings | null = null;

/**
 * Vectoriza un único documento (ej. producto o fragmento de manual).
 *
 * @param texto - Contenido textual del documento a indexar.
 * @param adapter - Adapter de embeddings opcional para inyección.
 * @returns Vector numérico de 1024 dimensiones.
 * @example
 * const vec = await vectorizarDoc("Taladro percutor 1100W");
 */
async function vectorizarDoc(
  texto: string,
  adapter: AdapterEmbeddings = obtenerAdapter(),
): Promise<Vector> {
  const limpio = limpiarTexto(texto);
  if (!limpio) {
    throw new ErrorApi(400, "El texto del documento no puede estar vacío");
  }

  const [vector] = await adapter.generar([limpio], "documento");
  return vector;
}

/**
 * Vectoriza un lote de documentos en orden (ej. chunks de un manual PDF).
 *
 * @param textos - Lista de textos a indexar.
 * @param adapter - Adapter de embeddings opcional para inyección.
 * @returns Lista de vectores en el mismo orden de entrada.
 * @example
 * const vecs = await vectorizarDocs(["Fragmento 1", "Fragmento 2"]);
 */
async function vectorizarDocs(
  textos: string[],
  adapter: AdapterEmbeddings = obtenerAdapter(),
): Promise<Vector[]> {
  if (textos.length === 0) {
    return [];
  }

  const limpios = textos.map(limpiarTexto);
  if (limpios.some((item) => !item)) {
    throw new ErrorApi(400, "Todos los textos a vectorizar deben tener contenido");
  }

  return adapter.generar(limpios, "documento");
}

/**
 * Vectoriza una consulta de búsqueda semántica del usuario.
 *
 * @param consulta - Pregunta o término de búsqueda.
 * @param adapter - Adapter de embeddings opcional para inyección.
 * @returns Vector numérico optimizado para búsqueda contra documentos.
 * @example
 * const vec = await vectorizarQuery("taladro para concreto");
 */
async function vectorizarQuery(
  consulta: string,
  adapter: AdapterEmbeddings = obtenerAdapter(),
): Promise<Vector> {
  const limpio = limpiarTexto(consulta);
  if (!limpio) {
    throw new ErrorApi(400, "La consulta no puede estar vacía");
  }

  const [vector] = await adapter.generar([limpio], "consulta");
  return vector;
}

// --- Internos ---

function obtenerAdapter(): AdapterEmbeddings {
  if (!adapterDefecto) {
    adapterDefecto = new CohereEmbeddings({
      apiKey: config.cohere.apiKey,
      modelo: config.cohere.modeloEmbeddings,
    });
  }

  return adapterDefecto;
}

function limpiarTexto(texto: string): string {
  return texto.replace(/\s+/g, " ").trim();
}

export { vectorizarDoc, vectorizarDocs, vectorizarQuery };
