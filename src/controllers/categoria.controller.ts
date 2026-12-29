import { Request, Response } from "express";

import {
  actCatSchema,
  crearCatSchema,
  idCatSchema,
  slugCatSchema,
} from "@/db/schemas";

import {
  actCat,
  crearCat,
  elimCat,
  obtenerCatId,
  obtenerCatSlug,
  obtenerCats,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const soloActivas = req.query.activas === "true";
  const lista = await obtenerCats(soloActivas);
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idCatSchema.parse(req.params);
  const categoria = await obtenerCatId(id);
  res.json(categoria);
}

async function obtenerPorSlug(req: Request, res: Response): Promise<void> {
  const { slug } = slugCatSchema.parse(req.params);
  const categoria = await obtenerCatSlug(slug);
  res.json(categoria);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearCatSchema.parse(req.body);
  const creada = await crearCat(datos);
  res.status(201).json(creada);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idCatSchema.parse(req.params);
  const datos = actCatSchema.parse(req.body);
  const actualizada = await actCat(id, datos);
  res.json(actualizada);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idCatSchema.parse(req.params);
  const eliminada = await elimCat(id);
  res.json(eliminada);
}

export { listar, obtenerPorId, obtenerPorSlug, crear, actualizar, eliminar };
