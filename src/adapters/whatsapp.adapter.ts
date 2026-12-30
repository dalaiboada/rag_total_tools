import pkg from "whatsapp-web.js";
import qrcode from "qrcode-terminal";

import { ErrorApi } from "@/utils/error-api";

import type { Client as TipoClienteWa, Message as TipoMensajeWa } from "whatsapp-web.js";

const { Client, LocalAuth } = pkg;

type EstadoCanal = "desconectado" | "conectando" | "conectado" | "error";

/**
 * Mensaje entrante normalizado desde cualquier canal de mensajería.
 */
interface MensajeEntrante {
  id: string;
  remitente: string;
  cuerpo: string;
  esGrupo: boolean;
  fecha: Date;
}

type ManejadorMensaje = (mensaje: MensajeEntrante) => Promise<void> | void;

/**
 * Contrato estable para adapters de canales de mensajería (WhatsApp, Telegram, etc.).
 */
interface AdapterMensajeria {
  /** Inicializa la conexión con el canal. */
  iniciar(): Promise<void>;
  /** Cierra la conexión con el canal de forma ordenada. */
  detener(): Promise<void>;
  /**
   * Envía un mensaje de texto a un destinatario.
   *
   * @param destinatario - Identificador o teléfono del destinatario.
   * @param texto - Contenido del mensaje.
   */
  enviarMensaje(destinatario: string, texto: string): Promise<void>;
  /**
   * Registra un callback para procesar mensajes entrantes.
   *
   * @param manejador - Función que recibe cada mensaje normalizado.
   */
  alRecibirMensaje(manejador: ManejadorMensaje): void;
  /** Retorna el estado actual de la conexión del canal. */
  obtenerEstado(): EstadoCanal;
  /** Muestra u oculta el indicador de "escribiendo..." en el chat. */
  indicarEscribiendo?(destinatario: string, activo?: boolean): Promise<void>;
}

/**
 * Opciones de configuración para el adapter de WhatsApp Web.
 */
interface OpcionesWhatsApp {
  rutaSesion: string;
}

/**
 * Adapter de mensajería respaldado por `whatsapp-web.js` con sesión local persistente.
 *
 * @example
 * const wa = new WhatsAppWebAdapter({ rutaSesion: ".wwebjs_auth" });
 * await wa.iniciar();
 */
class WhatsAppWebAdapter implements AdapterMensajeria {
  private readonly cliente: TipoClienteWa;
  private readonly manejadores: ManejadorMensaje[] = [];
  private estado: EstadoCanal = "desconectado";

  constructor(opciones: OpcionesWhatsApp) {
    this.cliente = new Client({
      authStrategy: new LocalAuth({ dataPath: opciones.rutaSesion }),
      webVersionCache: { type: "none" },
      puppeteer: {
        headless: true,
        protocolTimeout: 240000,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--no-first-run",
        ],
      },
    });

    this.registrarEventos();
  }

  /**
   * Inicia el cliente de WhatsApp Web y muestra el QR en consola si requiere autenticación.
   */
  async iniciar(): Promise<void> {
    if (this.estado === "conectado" || this.estado === "conectando") {
      return;
    }

    this.estado = "conectando";
    try {
      const listo = new Promise<void>((resolve, reject) => {
        this.cliente.once("ready", () => resolve());
        this.cliente.once("auth_failure", (msg: string) =>
          reject(new Error(`Fallo de autenticación: ${msg}`)),
        );
      });

      await this.cliente.initialize();
      await listo;
    } catch (error) {
      this.estado = "error";
      console.error("Error al inicializar WhatsApp:", error);
      throw new ErrorApi(500, "No se pudo inicializar el cliente de WhatsApp");
    }
  }

  /**
   * Cierra el navegador y la sesión activa de WhatsApp Web.
   */
  async detener(): Promise<void> {
    if (this.estado === "desconectado") {
      return;
    }

    await this.cliente.destroy();
    this.estado = "desconectado";
  }

  /**
   * Envía un mensaje de texto al destinatario indicado.
   *
   * @param destinatario - Número telefónico o JID de WhatsApp.
   * @param texto - Mensaje de texto a enviar.
   */
  async enviarMensaje(destinatario: string, texto: string): Promise<void> {
    if (this.estado !== "conectado") {
      throw new ErrorApi(503, "El canal de WhatsApp no está conectado");
    }

    const chatId = normalizarChatId(destinatario);
    await this.cliente.sendMessage(chatId, texto);
  }

  /**
   * Suscribe un manejador para mensajes entrantes de usuarios.
   *
   * @param manejador - Función que procesará cada mensaje entrante.
   */
  alRecibirMensaje(manejador: ManejadorMensaje): void {
    this.manejadores.push(manejador);
  }

  /**
   * Devuelve el estado actual de la conexión con WhatsApp Web.
   */
  obtenerEstado(): EstadoCanal {
    return this.estado;
  }

  /**
   * Muestra u oculta el estado de "escribiendo..." en el chat indicado.
   */
  async indicarEscribiendo(
    destinatario: string,
    activo = true,
  ): Promise<void> {
    if (this.estado !== "conectado") {
      return;
    }

    const chat = await this.cliente.getChatById(normalizarChatId(destinatario));
    if (activo) {
      await chat.sendStateTyping();
      return;
    }

    await chat.clearState();
  }

  private registrarEventos(): void {
    this.cliente.on("qr", (qr: string) => {
      this.estado = "conectando";
      console.log("Escanea el código QR para conectar WhatsApp:");
      qrcode.generate(qr, { small: true });
    });

    this.cliente.on("ready", () => {
      this.estado = "conectado";
      console.log("Cliente de WhatsApp Web conectado y listo.");
    });

    this.cliente.on("auth_failure", (mensaje: string) => {
      this.estado = "error";
      console.error("Fallo de autenticación en WhatsApp:", mensaje);
    });

    this.cliente.on("disconnected", (motivo: string) => {
      this.estado = "desconectado";
      console.warn("WhatsApp desconectado:", motivo);
    });

    this.cliente.on("message", (msg: TipoMensajeWa) => {
      void this.procesarEntrante(msg);
    });
  }

  private async procesarEntrante(msg: TipoMensajeWa): Promise<void> {
    if (msg.fromMe || msg.from === "status@broadcast") {
      return;
    }

    const entrante: MensajeEntrante = {
      id: msg.id._serialized,
      remitente: msg.from,
      cuerpo: msg.body,
      esGrupo: msg.from.endsWith("@g.us"),
      fecha: new Date(msg.timestamp * 1000),
    };

    for (const manejador of this.manejadores) {
      try {
        await manejador(entrante);
      } catch (error) {
        console.error("Error procesando mensaje entrante de WhatsApp:", error);
      }
    }
  }
}

// --- Internos ---

function normalizarChatId(destinatario: string): string {
  const limpio = destinatario.trim();
  if (limpio.includes("@")) {
    return limpio;
  }

  const soloDigitos = limpio.replace(/\D/g, "");
  return `${soloDigitos}@c.us`;
}

export { WhatsAppWebAdapter };

export type {
  AdapterMensajeria,
  EstadoCanal,
  ManejadorMensaje,
  MensajeEntrante,
  OpcionesWhatsApp,
};
