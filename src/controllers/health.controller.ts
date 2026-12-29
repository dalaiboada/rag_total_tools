import { Request, Response } from "express";

import { obtenerDatosSalud } from "@/services/health.service";

/**
 * Endpoint `GET /health`: reporta el estado del servidor y sus dependencias
 * (`baseDeDatos`, `embeddings`, `llm` y `whatsapp`). Devuelve 200 si todas están
 * operativas o 503 si alguna está degradada.
 *
 * @param _req - Petición HTTP entrante.
 * @param res - Respuesta HTTP con el estado de salud.
 */
export async function obtenerEstado(_req: Request, res: Response) {
  const datos = await obtenerDatosSalud();
  res.status(datos.estado === "ok" ? 200 : 503).json(datos);
}
