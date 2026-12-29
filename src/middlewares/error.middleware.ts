import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ErrorApi } from "@/utils/error-api";

/**
 * Middleware para capturar errores de validación, dominio, base de datos e inesperados.
 *
 * @param error - Error lanzado en la petición.
 * @param _req - Petición HTTP entrante.
 * @param res - Respuesta HTTP.
 * @param _next - Función siguiente de Express.
 */
function manejarErrores(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof ErrorApi) {
    res.status(error.estadoHttp).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: "Datos de entrada inválidos",
      detalles: error.issues.map((issue) => ({
        campo: issue.path.join("."),
        mensaje: issue.message,
      })),
    });
    return;
  }

  const errorPg = mapearErrorPostgres(error);
  if (errorPg) {
    res.status(errorPg.estadoHttp).json({ error: errorPg.mensaje });
    return;
  }

  console.error("Error inesperado:", error);
  res.status(500).json({ error: "Error interno del servidor" });
}

// --- Internos ---

const ERRORES_POSTGRES: Record<string, { estadoHttp: number; mensaje: string }> = {
  "23505": {
    estadoHttp: 409,
    mensaje: "Ya existe un registro con esos datos únicos",
  },
  "23503": {
    estadoHttp: 409,
    mensaje: "No se puede completar la operación porque existen registros asociados o la referencia no existe",
  },
  "23514": {
    estadoHttp: 400,
    mensaje: "Los datos no cumplen las restricciones de validación",
  },
  "22P02": {
    estadoHttp: 400,
    mensaje: "Formato de identificador o dato inválido",
  },
};

function obtenerCodigoPostgres(error: unknown): string | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }

  const registro = error as { code?: unknown; cause?: unknown };
  if (typeof registro.code === "string") {
    return registro.code;
  }

  if (typeof registro.cause === "object" && registro.cause !== null) {
    const causa = registro.cause as { code?: unknown };
    if (typeof causa.code === "string") {
      return causa.code;
    }
  }

  return null;
}

function mapearErrorPostgres(error: unknown): { estadoHttp: number; mensaje: string } | null {
  const codigo = obtenerCodigoPostgres(error);
  if (!codigo) {
    return null;
  }

  return ERRORES_POSTGRES[codigo] ?? null;
}

export { manejarErrores };
