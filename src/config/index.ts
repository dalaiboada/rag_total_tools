import dotenv from "dotenv";

dotenv.config();

type Entorno = "development" | "test" | "production";
type SameSite = "lax" | "strict" | "none";

function obtenerEntorno(valor: string | undefined): Entorno {
  if (valor === "test" || valor === "production") {
    return valor;
  }

  return "development";
}

function obtenerSameSite(valor: string | undefined): SameSite {
  if (valor === "strict" || valor === "none") {
    return valor;
  }

  return "lax";
}

function obtenerBooleano(valor: string | undefined, defecto: boolean): boolean {
  if (valor === "true") {
    return true;
  }
  if (valor === "false") {
    return false;
  }

  return defecto;
}

function obtenerNumero(valor: string | undefined, defecto: number): number {
  const numero = Number(valor);
  if (!valor || Number.isNaN(numero) || numero <= 0) {
    return defecto;
  }

  return numero;
}

const nodeEnv = obtenerEntorno(process.env.NODE_ENV);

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
};

export { config };
export type { Entorno, SameSite };
