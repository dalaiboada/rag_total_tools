/**
 * Configuración centralizada de la aplicación cargada desde variables de entorno.
 */
import dotenv from "dotenv";

dotenv.config();

type Entorno = "development" | "test" | "production";
type SameSite = "lax" | "strict" | "none";

/** Normaliza el entorno de ejecución, usando "development" por defecto. */
function obtenerEntorno(valor: string | undefined): Entorno {
  if (valor === "test" || valor === "production") {
    return valor;
  }

  return "development";
}

/** Normaliza la política SameSite de cookies, usando "lax" por defecto. */
function obtenerSameSite(valor: string | undefined): SameSite {
  if (valor === "strict" || valor === "none") {
    return valor;
  }

  return "lax";
}

/** Convierte una variable de entorno en booleano, o devuelve el valor por defecto. */
function obtenerBooleano(valor: string | undefined, defecto: boolean): boolean {
  if (valor === "true" || valor === "false") {
    return valor === "true";
  }

  return defecto;
}

/** Convierte una variable de entorno en número positivo, o devuelve el valor por defecto. */
function obtenerNumero(valor: string | undefined, defecto: number): number {
  const numero = Number(valor);
  if (!valor || Number.isNaN(numero) || numero <= 0) {
    return defecto;
  }

  return numero;
}

/** Parsea una lista de orígenes CORS separados por comas. */
function obtenerListaCors(valor: string | undefined): string[] {
  if (!valor) return [];

  return valor
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const nodeEnv = obtenerEntorno(process.env.NODE_ENV);

/** Objeto de configuración global exportado para el resto del backend. */
const config = {
  nodeEnv,
  puerto: process.env.PUERTO || 3000,
  dbUrl: process.env.DB_URL || "",
  jwtSecret: process.env.JWT_SECRET || "dev",
  jwtExpiraEn: process.env.JWT_EXPIRA_EN || "8h",
  cookie: {
    nombre: process.env.COOKIE_NOMBRE || "token",
    maxAgeMs: obtenerNumero(process.env.COOKIE_MAX_AGE_MS, 8 * 60 * 60 * 1000),
    opciones: {
      httpOnly: obtenerBooleano(process.env.COOKIE_HTTP_ONLY, true),
      sameSite: obtenerSameSite(process.env.COOKIE_SAME_SITE),
      secure: obtenerBooleano(process.env.COOKIE_SECURE, nodeEnv === "production"),
    },
  },
  cohere: {
    apiKey: process.env.COHERE_API_KEY || "",
    modeloEmbeddings:
      process.env.COHERE_EMBEDDINGS_MODEL || "embed-multilingual-v3.0",
    modeloLlm: process.env.COHERE_LLM_MODEL || "command-r-plus-08-2024",
  },
  whatsapp: {
    rutaSesion: process.env.WHATSAPP_SESSION_PATH || ".wwebjs_auth",
  },
  cors: {
    origenes: obtenerListaCors(process.env.CORS_ORIGENES),
  },
};

export { config };
export type { Entorno, SameSite };
