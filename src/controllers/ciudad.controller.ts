import { Request, Response } from "express";
import {
  actCiudadSchema,
  crearCiudadSchema,
  idCiudadSchema,
  idEstadoSchema,
} from "@/db/schemas";
import {
  actCiudad,
  crearCiudad,
  elimCiudad,
  obtenerCiudadId,
  obtenerCiudades,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const estadoId = req.query.estadoId
    ? idEstadoSchema.shape.id.parse(req.query.estadoId)
    : undefined;

  const lista = await obtenerCiudades(estadoId);
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idCiudadSchema.parse(req.params);
  const ciudad = await obtenerCiudadId(id);
  res.json(ciudad);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearCiudadSchema.parse(req.body);
  const creada = await crearCiudad(datos);
  res.status(201).json(creada);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idCiudadSchema.parse(req.params);
  const datos = actCiudadSchema.parse(req.body);
  const actualizada = await actCiudad(id, datos);
  res.json(actualizada);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idCiudadSchema.parse(req.params);
  const eliminada = await elimCiudad(id);
  res.json(eliminada);
}

export { listar, obtenerPorId, crear, actualizar, eliminar };
