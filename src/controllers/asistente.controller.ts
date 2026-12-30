import { Request, Response } from "express";
import { z } from "zod";
import { actAgenteSchema, idConvSchema } from "@/db/schemas";
import {
  cambiarEstadoConv,
  estadoAsistente,
  guardarConfig,
  obtenerConfig,
  obtenerConvs,
  obtenerMsgsConv,
  reiniciarCanal,
} from "@/services";

const estadoConvSchema = z.object({
  estado: z.enum(["activa", "pausada", "cerrada"]),
});

const filtroConvSchema = z.object({
  clienteId: z.string().uuid().optional(),
  estado: z.enum(["activa", "pausada", "cerrada"]).optional(),
});

async function verEstado(_req: Request, res: Response): Promise<void> {
  res.json({ estado: estadoAsistente() });
}

async function reiniciar(_req: Request, res: Response): Promise<void> {
  await reiniciarCanal();
  res.json({ estado: estadoAsistente() });
}

async function verConfig(_req: Request, res: Response): Promise<void> {
  const cfg = await obtenerConfig();
  res.json(cfg);
}

async function actConfig(req: Request, res: Response): Promise<void> {
  const datos = actAgenteSchema.parse(req.body);
  const actualizada = await guardarConfig(datos);
  res.json(actualizada);
}

async function listarConvs(req: Request, res: Response): Promise<void> {
  const filtros = filtroConvSchema.parse(req.query);
  const lista = await obtenerConvs(filtros);
  res.json(lista);
}

async function verMsgs(req: Request, res: Response): Promise<void> {
  const { id } = idConvSchema.parse(req.params);
  const mensajes = await obtenerMsgsConv(id);
  res.json(mensajes);
}

async function cambiarEstado(req: Request, res: Response): Promise<void> {
  const { id } = idConvSchema.parse(req.params);
  const { estado } = estadoConvSchema.parse(req.body);
  const actualizada = await cambiarEstadoConv(id, estado);
  res.json(actualizada);
}

export {
  verEstado,
  reiniciar,
  verConfig,
  actConfig,
  listarConvs,
  verMsgs,
  cambiarEstado,
};
