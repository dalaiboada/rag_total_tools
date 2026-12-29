import { Request, Response } from "express";
import {
  actSedeSchema,
  crearSedeSchema,
  idCiudadSchema,
  idSedeSchema,
} from "@/db/schemas";
import {
  actSede,
  crearSede,
  elimSede,
  obtenerSedeId,
  obtenerSedes,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const soloActivas = req.query.activas === "true";
  const ciudadId = req.query.ciudadId
    ? idCiudadSchema.shape.id.parse(req.query.ciudadId)
    : undefined;

  const lista = await obtenerSedes({ soloActivas, ciudadId });
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idSedeSchema.parse(req.params);
  const sede = await obtenerSedeId(id);
  res.json(sede);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearSedeSchema.parse(req.body);
  const creada = await crearSede(datos);
  res.status(201).json(creada);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idSedeSchema.parse(req.params);
  const datos = actSedeSchema.parse(req.body);
  const actualizada = await actSede(id, datos);
  res.json(actualizada);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idSedeSchema.parse(req.params);
  const eliminada = await elimSede(id);
  res.json(eliminada);
}

export { listar, obtenerPorId, crear, actualizar, eliminar };
