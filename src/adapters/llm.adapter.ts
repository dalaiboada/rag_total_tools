import { CohereClientV2, CohereError, CohereTimeoutError } from "cohere-ai";

import { ErrorApi } from "@/utils/error-api";

import type { Cohere } from "cohere-ai";

type RolMensaje = "sistema" | "usuario" | "asistente";

/**
 * Mensaje individual dentro del historial de conversación con el LLM.
 */
interface MensajeLlm {
  rol: RolMensaje;
  contenido: string;
}

/**
 * Opciones de configuración para una llamada de generación de texto.
 */
interface OpcionesChat {
  sistema?: string;
  historial?: MensajeLlm[];
  temperatura?: number;
  maxTokens?: number;
}

/**
 * Contrato estable para proveedores de modelos de lenguaje (LLM).
 */
interface AdapterLlm {
  /**
   * Genera una respuesta de texto a partir de un prompt y opciones de contexto.
   *
   * @param prompt - Pregunta o instrucción actual del usuario.
   * @param opciones - Prompt de sistema, historial y parámetros de generación.
   * @returns Texto generado por el modelo.
   */
  generar(prompt: string, opciones?: OpcionesChat): Promise<string>;
}

/**
 * Opciones de inicialización para el adapter de Cohere LLM.
 */
interface OpcionesCohereLlm {
  apiKey: string;
  modelo: string;
}

/**
 * Adapter de LLM respaldado por la API v2 de Cohere (`command-r-plus-08-2024`).
 *
 * @example
 * const llm = new CohereLlm({ apiKey: process.env.COHERE_API_KEY! });
 * const resp = await llm.generar("¿Qué taladro recomiendas para concreto?");
 */
class CohereLlm implements AdapterLlm {
  private readonly cliente: CohereClientV2;
  private readonly modelo: string;

  constructor(opciones: OpcionesCohereLlm) {
    if (!opciones.apiKey.trim()) {
      throw new ErrorApi(500, "COHERE_API_KEY no está configurada");
    }

    this.cliente = new CohereClientV2({ token: opciones.apiKey });
    this.modelo = opciones.modelo.trim();
  }

  /**
   * Envía el historial y el prompt actual al modelo de Cohere y retorna el texto.
   *
   * @param prompt - Mensaje actual del usuario.
   * @param opciones - Configuración opcional (sistema, historial, temperatura, maxTokens).
   * @returns Respuesta textual generada por el modelo.
   */
  async generar(prompt: string, opciones?: OpcionesChat): Promise<string> {
    const mensajes = construirMensajes(prompt, opciones);

    try {
      const res = await this.cliente.chat({
        model: this.modelo,
        messages: mensajes,
        temperature: opciones?.temperatura,
        maxTokens: opciones?.maxTokens,
      });

      const texto = extraerTexto(res.message?.content);
      if (!texto) {
        throw new ErrorApi(502, "El modelo LLM devolvió una respuesta vacía");
      }

      return texto;
    } catch (error) {
      throw mapearErrorLlm(error);
    }
  }
}

// --- Internos ---

function construirMensajes(
  prompt: string,
  opciones?: OpcionesChat,
): Cohere.ChatMessageV2[] {
  const mensajes: Cohere.ChatMessageV2[] = [];

  if (opciones?.sistema?.trim()) {
    mensajes.push({ role: "system", content: opciones.sistema.trim() });
  }

  if (opciones?.historial) {
    for (const msg of opciones.historial) {
      if (msg.rol === "sistema") {
        mensajes.push({ role: "system", content: msg.contenido });
      } else if (msg.rol === "asistente") {
        mensajes.push({ role: "assistant", content: msg.contenido });
      } else {
        mensajes.push({ role: "user", content: msg.contenido });
      }
    }
  }

  mensajes.push({ role: "user", content: prompt });
  return mensajes;
}

function extraerTexto(
  contenido: Cohere.AssistantMessageResponseContentItem[] | undefined,
): string {
  if (!contenido || contenido.length === 0) {
    return "";
  }

  return contenido
    .filter((item): item is { type: "text"; text: string } => item.type === "text")
    .map((item) => item.text)
    .join("")
    .trim();
}

function mapearErrorLlm(error: unknown): ErrorApi {
  if (error instanceof ErrorApi) {
    return error;
  }

  if (error instanceof CohereTimeoutError) {
    return new ErrorApi(504, "Tiempo de espera agotado al generar respuesta del LLM");
  }

  if (error instanceof CohereError) {
    return new ErrorApi(502, "Error al comunicarse con el servicio LLM");
  }

  return new ErrorApi(500, "Error inesperado al generar respuesta del LLM");
}

export { CohereLlm };

export type {
  AdapterLlm,
  MensajeLlm,
  OpcionesChat,
  OpcionesCohereLlm,
  RolMensaje,
};
