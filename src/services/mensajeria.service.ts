import { WhatsAppWebAdapter } from "@/adapters";
import { config } from "@/config";
import { ErrorApi } from "@/utils/error-api";

import type {
  AdapterMensajeria,
  EstadoCanal,
  ManejadorMensaje,
} from "@/adapters";

let adapterDefecto: AdapterMensajeria | null = null;

/**
 * Inicializa el canal de mensajería configurado.
 *
 * @param adapter - Adapter de mensajería opcional para inyección de dependencias.
 */
async function iniciarMensajeria(
  adapter: AdapterMensajeria = obtenerAdapter(),
): Promise<void> {
  await adapter.iniciar();
}

/**
 * Detiene el canal de mensajería de forma ordenada.
 *
 * @param adapter - Adapter de mensajería opcional para inyección de dependencias.
 */
async function detenerMensajeria(
  adapter: AdapterMensajeria = obtenerAdapter(),
): Promise<void> {
  await adapter.detener();
}

/**
 * Envía un mensaje de texto a un destinatario a través del canal activo.
 *
 * @param destinatario - Teléfono o identificador del chat.
 * @param texto - Contenido del mensaje a enviar.
 * @param adapter - Adapter de mensajería opcional para inyección de dependencias.
 */
async function enviarMensaje(
  destinatario: string,
  texto: string,
  adapter: AdapterMensajeria = obtenerAdapter(),
): Promise<void> {
  if (!destinatario.trim()) {
    throw new ErrorApi(400, "El destinatario no puede estar vacío");
  }

  const limpio = texto.trim();
  if (!limpio) {
    throw new ErrorApi(400, "El mensaje no puede estar vacío");
  }

  await adapter.enviarMensaje(destinatario, limpio);
}

/**
 * Registra un manejador para procesar los mensajes entrantes del canal.
 *
 * @param manejador - Función que recibe cada mensaje entrante normalizado.
 * @param adapter - Adapter de mensajería opcional para inyección de dependencias.
 */
function registrarManejador(
  manejador: ManejadorMensaje,
  adapter: AdapterMensajeria = obtenerAdapter(),
): void {
  adapter.alRecibirMensaje(manejador);
}

/**
 * Consulta el estado actual de la conexión del canal de mensajería.
 *
 * @param adapter - Adapter de mensajería opcional para inyección de dependencias.
 * @returns Estado actual (`desconectado`, `conectando`, `conectado` o `error`).
 */
function obtenerEstadoCanal(
  adapter: AdapterMensajeria = obtenerAdapter(),
): EstadoCanal {
  return adapter.obtenerEstado();
}

/**
 * Muestra u oculta el indicador de "escribiendo..." en el chat destino.
 */
async function indicarEscribiendo(
  destinatario: string,
  activo = true,
  adapter: AdapterMensajeria = obtenerAdapter(),
): Promise<void> {
  if (!destinatario.trim() || !adapter.indicarEscribiendo) {
    return;
  }

  await adapter.indicarEscribiendo(destinatario, activo);
}

// --- Internos ---

function obtenerAdapter(): AdapterMensajeria {
  if (!adapterDefecto) {
    adapterDefecto = new WhatsAppWebAdapter({
      rutaSesion: config.whatsapp.rutaSesion,
    });
  }

  return adapterDefecto;
}

export {
  detenerMensajeria,
  enviarMensaje,
  indicarEscribiendo,
  iniciarMensajeria,
  obtenerEstadoCanal,
  registrarManejador,
};
