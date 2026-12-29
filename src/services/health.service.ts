import { config } from "@/config";
import { verificarConexion } from "@/db";
import { vectorizarQuery } from "@/services/embeddings.service";
import { generarRespuesta } from "@/services/llm.service";
import { obtenerEstadoCanal } from "@/services/mensajeria.service";

type EstadoIa = "conectado" | "no conectado" | "sin verificar";

let estadoEmb: EstadoIa = "sin verificar";
let estadoLlm: EstadoIa = "sin verificar";

/**
 * Verifica al arranque que los modelos de embeddings y LLM respondan correctamente.
 *
 * @returns Estado de disponibilidad de ambos servicios de IA.
 */
async function verificarIa(): Promise<{ embeddings: EstadoIa; llm: EstadoIa }> {
  const [resEmb, resLlm] = await Promise.allSettled([
    vectorizarQuery("ping"),
    generarRespuesta("Responde solo: ok", { maxTokens: 5, temperatura: 0 }),
  ]);

  estadoEmb = resEmb.status === "fulfilled" ? "conectado" : "no conectado";
  estadoLlm = resLlm.status === "fulfilled" ? "conectado" : "no conectado";

  if (resEmb.status === "rejected") {
    console.warn("Embeddings no disponible al iniciar:", resEmb.reason);
  }
  if (resLlm.status === "rejected") {
    console.warn("LLM no disponible al iniciar:", resLlm.reason);
  }

  return { embeddings: estadoEmb, llm: estadoLlm };
}

/**
 * Obtiene el estado de salud del servidor y sus dependencias (DB, embeddings, LLM y WhatsApp).
 *
 * @returns Resumen de estado para el endpoint `/health`.
 */
async function obtenerDatosSalud() {
  const baseDeDatos = await verificarConexion();
  const whatsapp = obtenerEstadoCanal();
  const saludable =
    baseDeDatos &&
    estadoEmb === "conectado" &&
    estadoLlm === "conectado" &&
    whatsapp === "conectado";

  return {
    estado: saludable ? "ok" : "degradado",
    entorno: config.nodeEnv,
    tiempoActivo: process.uptime(),
    fecha: new Date().toISOString(),
    dependencias: {
      baseDeDatos: baseDeDatos ? "conectada" : "no conectada",
      embeddings: estadoEmb,
      llm: estadoLlm,
      whatsapp,
    },
  };
}

export { obtenerDatosSalud, verificarIa };
