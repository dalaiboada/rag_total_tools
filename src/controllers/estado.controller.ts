import { Request, Response } from "express";
import {
  actEstadoSchema,
  crearEstadoSchema,
  idEstadoSchema,
} from "@/db/schemas";
import {
  actEstado,
  crearEstado,
  elimEstado,
  obtenerEstadoId,
  obtenerEstados,
} from "@/services";

async function listar(_req: Request, res: Response): Promise<void> {
  const lista = await obtenerEstados();
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idEstadoSchema.parse(req.params);
  const estado = await obtenerEstadoId(id);
  res.json(estado);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearEstadoSchema.parse(req.body);
  const creado = await crearEstado(datos);
  res.status(201).json(creado);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idEstadoSchema.parse(req.params);
  const datos = actEstadoSchema.parse(req.body);
  const actualizado = await actEstado(id, datos);
  res.json(actualizado);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idEstadoSchema.parse(req.params);
  const eliminado = await elimEstado(id);
  res.json(eliminado);
}

export { listar, obtenerPorId, crear, actualizar, eliminar };
