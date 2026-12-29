import { Request, Response } from "express";
import { obtenerResumen } from "@/services";

async function obtener(_req: Request, res: Response): Promise<void> {
  const resumen = await obtenerResumen();
  res.json(resumen);
}

export { obtener };
