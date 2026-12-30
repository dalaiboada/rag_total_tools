import { config } from "@/config";
import {
  actConfigAgente,
  actConv,
  buscarCliWaId,
  buscarConfigAgente,
  buscarConvActiva,
  buscarConvId,
  crearCli,
  crearConfigAgente,
  crearConv,
  crearMsgConv,
  listarConvs,
  listarMsgsConv,
  listarSedes,
  listarUltimosMsgs,
} from "@/repositories";
import { generarRespuesta } from "@/services/llm.service";
import { buscarChunks } from "@/services/manual-chunk.service";
import {
  detenerMensajeria,
  enviarMensaje,
  indicarEscribiendo,
  iniciarMensajeria,
  obtenerEstadoCanal,
  registrarManejador,
} from "@/services/mensajeria.service";
import { buscarProdsRag } from "@/services/producto.service";
import { ErrorApi } from "@/utils/error-api";

import type { EstadoCanal, MensajeEntrante, MensajeLlm } from "@/adapters";
import type {
  ActConfigAgente,
  ConfigAgente,
  Conversacion,
  MensajeConv,
  Sede,
} from "@/db/schemas";
import type { FiltrosConv } from "@/repositories";

type EstadoConv = "activa" | "pausada" | "cerrada";

type ContextoRag = {
  productos: Array<{
    sku: string;
    nombre: string;
    precio: string;
    categoria: string;
    subcategoria: string;
    stockTotal: number;
  }>;
  sedes: Array<{ nombre: string; direccion: string; telefono: string | null }>;
  manuales: Array<{ contenido: string; similitud: number }>;
};

const PROMPT_DEFECTO = [
  "Eres el asistente virtual oficial de Total Tools.",
  "Responde de forma clara, amable y concisa para WhatsApp.",
  "Usa únicamente los datos proporcionados en el contexto JSON actual de la base de datos.",
  "Nunca reutilices ni mezcles precios o nombres de mensajes anteriores si no coinciden con el contexto actual.",
  "Cuando el cliente pregunte por un tipo de herramienta, enumera todas las opciones relevantes encontradas en productos con su precio y disponibilidad.",
  "Si no encuentras el producto, stock o dato solicitado en el contexto, dilo con honestidad.",
].join(" ");

let manejadorListo = false;

/**
 * Registra el manejador de WhatsApp e inicia el canal de mensajería.
 */
async function iniciarAsistente(): Promise<void> {
  if (!manejadorListo) {
    registrarManejador(procesarMsg);
    manejadorListo = true;
  }

  await iniciarMensajeria();
}

/**
 * Procesa un mensaje entrante de WhatsApp y responde usando RAG y la BD.
 *
 * @param msg - Mensaje normalizado recibido desde el canal de mensajería.
 */
async function procesarMsg(msg: MensajeEntrante): Promise<void> {
  if (msg.esGrupo || !msg.cuerpo.trim()) {
    return;
  }

  const cfg = await obtenerConfig();
  if (!cfg.activo) {
    return;
  }

  const cliente = await obtenerOCrearCli(msg.remitente);
  if (!cliente.botHabilitado) {
    return;
  }

  const conv = await obtenerConvActiva(cliente.id);
  if (conv.estado !== "activa") {
    return;
  }

  await registrarMsg(conv.id, "usuario", msg.cuerpo.trim());
  const inicio = Date.now();

  try {
    await indicarEscribiendo(msg.remitente, true).catch(() => undefined);
    const historial = await cargarHistorial(conv.id, cfg.maxMsgsHist);
    const contexto = await buscarContexto(msg.cuerpo, historial);
    const prompt = armarPrompt(msg.cuerpo, contexto);

    const respuesta = await generarRespuesta(prompt, {
      sistema: cfg.systemPrompt,
      historial,
      temperatura: cfg.temperatura,
    });

    await registrarMsg(conv.id, "asistente", respuesta, {
      contextoUsado: contexto,
      modeloLlm: config.cohere.modeloLlm,
      latenciaMs: Date.now() - inicio,
    });

    await enviarMensaje(msg.remitente, respuesta);
  } catch (err) {
    const detalle = err instanceof Error ? err.message : "Error desconocido";
    await registrarMsg(conv.id, "sistema", "Error al procesar consulta", {
      latenciaMs: Date.now() - inicio,
      error: detalle,
    });
    throw err;
  } finally {
    await indicarEscribiendo(msg.remitente, false).catch(() => undefined);
  }
}

/**
 * Obtiene la configuración activa del agente o crea una por defecto.
 *
 * @returns Configuración del agente.
 */
async function obtenerConfig(): Promise<ConfigAgente> {
  const actual = await buscarConfigAgente();
  if (actual) {
    return actual;
  }

  return crearConfigAgente({ systemPrompt: PROMPT_DEFECTO });
}

/**
 * Actualiza los parámetros de comportamiento del agente.
 *
 * @param datos - Campos a modificar en la configuración.
 * @returns Configuración actualizada.
 */
async function guardarConfig(datos: ActConfigAgente): Promise<ConfigAgente> {
  const actual = await obtenerConfig();
  const actualizada = await actConfigAgente(actual.id, datos);
  if (!actualizada) {
    throw new ErrorApi(404, "Configuración de agente no encontrada");
  }

  return actualizada;
}

/**
 * Lista las conversaciones registradas con filtros opcionales.
 */
async function obtenerConvs(filtros?: FiltrosConv): Promise<Conversacion[]> {
  return listarConvs(filtros);
}

/**
 * Obtiene una conversación por su UUID o lanza 404.
 */
async function obtenerConvId(id: string): Promise<Conversacion> {
  const conv = await buscarConvId(id);
  if (!conv) {
    throw new ErrorApi(404, "Conversación no encontrada");
  }

  return conv;
}

/**
 * Obtiene el historial completo de mensajes de una conversación.
 */
async function obtenerMsgsConv(convId: string): Promise<MensajeConv[]> {
  await obtenerConvId(convId);
  return listarMsgsConv(convId);
}

/**
 * Cambia el estado de una conversación (`activa`, `pausada` o `cerrada`).
 */
async function cambiarEstadoConv(
  id: string,
  estado: EstadoConv,
): Promise<Conversacion> {
  const actualizada = await actConv(id, { estado });
  if (!actualizada) {
    throw new ErrorApi(404, "Conversación no encontrada");
  }

  return actualizada;
}

/**
 * Consulta el estado actual del canal de WhatsApp.
 */
function estadoAsistente(): EstadoCanal {
  return obtenerEstadoCanal();
}

/**
 * Reinicia la conexión de WhatsApp para reestablecer o cambiar la sesión.
 */
async function reiniciarCanal(): Promise<void> {
  await detenerMensajeria();
  await iniciarAsistente();
}

// --- Internos ---

async function obtenerOCrearCli(whatsappId: string) {
  const existente = await buscarCliWaId(whatsappId);
  if (existente) {
    return existente;
  }

  return crearCli({ whatsappId });
}

async function obtenerConvActiva(clienteId: string): Promise<Conversacion> {
  const activa = await buscarConvActiva(clienteId);
  if (activa) {
    return activa;
  }

  return crearConv({ clienteId, estado: "activa" });
}

async function registrarMsg(
  convId: string,
  rol: "usuario" | "asistente" | "sistema",
  contenido: string,
  extra?: {
    contextoUsado?: ContextoRag;
    modeloLlm?: string;
    latenciaMs?: number;
    error?: string;
  },
): Promise<void> {
  await crearMsgConv({
    conversacionId: convId,
    rol,
    contenido,
    contextoUsado: extra?.contextoUsado,
    modeloLlm: extra?.modeloLlm,
    latenciaMs: extra?.latenciaMs,
    error: extra?.error,
  });

  await actConv(convId, { ultimoMensajeAt: new Date() });
}

async function cargarHistorial(
  convId: string,
  limite: number,
): Promise<MensajeLlm[]> {
  const msgs = await listarUltimosMsgs(convId, limite);
  return msgs
    .filter((m) => m.rol === "usuario" || m.rol === "asistente")
    .map((m) => ({
      rol: m.rol as "usuario" | "asistente",
      contenido: m.contenido,
    }));
}

async function buscarContexto(
  consulta: string,
  historial: MensajeLlm[],
): Promise<ContextoRag> {
  const consultaRag = armarConsulta(consulta, historial);

  const [prods, sedes, chunks] = await Promise.all([
    buscarProdsRag(consultaRag, 12).catch(() => []),
    listarSedes({ soloActivas: true }),
    buscarChunks({ q: consultaRag, limite: 4 }).catch(() => []),
  ]);

  const productos = prods.map((p) => ({
    sku: p.sku,
    nombre: p.nombre,
    precio: String(p.precio),
    categoria: p.categoria,
    subcategoria: p.subcategoria,
    stockTotal: p.stockTotal,
  }));

  return {
    productos,
    sedes: sedes.slice(0, 10).map(resumirSede),
    manuales: chunks.map((c) => ({
      contenido: c.contenido,
      similitud: Number(c.similitud.toFixed(3)),
    })),
  };
}

function armarConsulta(consulta: string, historial: MensajeLlm[]): string {
  const limpia = consulta.trim();
  const palabras = limpia.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/);
  const esSeguimiento = palabras.length <= 6;

  if (!esSeguimiento) {
    return limpia;
  }

  const previo = [...historial]
    .reverse()
    .find((m) => m.rol === "usuario");

  return previo ? `${previo.contenido} ${limpia}` : limpia;
}

function resumirSede(sede: Sede) {
  return {
    nombre: sede.nombre,
    direccion: sede.direccion,
    telefono: sede.telefono,
  };
}

function armarPrompt(consulta: string, contexto: ContextoRag): string {
  return [
    "Contexto de base de datos (JSON):",
    JSON.stringify(contexto),
    "",
    `Pregunta del cliente: ${consulta}`,
  ].join("\n");
}

export {
  iniciarAsistente,
  procesarMsg,
  obtenerConfig,
  guardarConfig,
  obtenerConvs,
  obtenerConvId,
  obtenerMsgsConv,
  cambiarEstadoConv,
  estadoAsistente,
  reiniciarCanal,
};
