import { Request, Response } from "express";
import {
  actSubcatSchema,
  crearSubcatSchema,
  idCatSchema,
  idSubcatSchema,
  slugSubcatSchema,
} from "@/db/schemas";
import {
  actSubcat,
  crearSubcat,
  elimSubcat,
  obtenerSubcatId,
  obtenerSubcatSlug,
  obtenerSubcats,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const soloActivas = req.query.activas === "true";
  const categoriaId = req.query.categoriaId
    ? idCatSchema.shape.id.parse(req.query.categoriaId)
    : undefined;

  const lista = await obtenerSubcats({ soloActivas, categoriaId });
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idSubcatSchema.parse(req.params);
  const subcategoria = await obtenerSubcatId(id);
  res.json(subcategoria);
}

async function obtenerPorSlug(req: Request, res: Response): Promise<void> {
  const { slug } = slugSubcatSchema.parse(req.params);
  const subcategoria = await obtenerSubcatSlug(slug);
  res.json(subcategoria);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearSubcatSchema.parse(req.body);
  const creada = await crearSubcat(datos);
  res.status(201).json(creada);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idSubcatSchema.parse(req.params);
  const datos = actSubcatSchema.parse(req.body);
  const actualizada = await actSubcat(id, datos);
  res.json(actualizada);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idSubcatSchema.parse(req.params);
  const eliminada = await elimSubcat(id);
  res.json(eliminada);
}

export { listar, obtenerPorId, obtenerPorSlug, crear, actualizar, eliminar };
