import { CohereLlm } from "@/adapters";
import { config } from "@/config";
import { ErrorApi } from "@/utils/error-api";

import type { AdapterLlm, OpcionesChat } from "@/adapters";

let adapterDefecto: AdapterLlm | null = null;

/**
 * Genera una respuesta usando el modelo LLM configurado.
 *
 * @param prompt - Pregunta o instrucción para el modelo.
 * @param opciones - Prompt de sistema, historial y parámetros de generación.
 * @param adapter - Adapter de LLM opcional para inyección de dependencias.
 * @returns Respuesta generada por el modelo.
 * @example
 * const respuesta = await generarRespuesta("¿Qué taladro recomiendas?", {
 *   sistema: "Eres un asistente de Total Tools.",
 * });
 */
async function generarRespuesta(
  prompt: string,
  opciones?: OpcionesChat,
  adapter: AdapterLlm = obtenerAdapter(),
): Promise<string> {
  const limpio = prompt.trim();
  if (!limpio) {
    throw new ErrorApi(400, "El prompt no puede estar vacío");
  }

  return adapter.generar(limpio, opciones);
}

// --- Internos ---

function obtenerAdapter(): AdapterLlm {
  if (!adapterDefecto) {
    adapterDefecto = new CohereLlm({
      apiKey: config.cohere.apiKey,
      modelo: config.cohere.modeloLlm,
    });
  }

  return adapterDefecto;
}

export { generarRespuesta };
