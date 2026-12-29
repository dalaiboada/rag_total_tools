import { Request, Response } from "express";
import {
  actInvSchema,
  crearInvSchema,
  idInvSchema,
  idProdSchema,
  idSedeSchema,
} from "@/db/schemas";
import {
  actInv,
  crearInv,
  elimInv,
  obtenerInvId,
  obtenerInvs,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const productoId = req.query.productoId
    ? idProdSchema.shape.id.parse(req.query.productoId)
    : undefined;
  const sedeId = req.query.sedeId
    ? idSedeSchema.shape.id.parse(req.query.sedeId)
    : undefined;
  const bajoStock = req.query.bajoStock === "true";

  const lista = await obtenerInvs({ productoId, sedeId, bajoStock });
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idInvSchema.parse(req.params);
  const inventario = await obtenerInvId(id);
  res.json(inventario);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearInvSchema.parse(req.body);
  const creado = await crearInv(datos);
  res.status(201).json(creado);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idInvSchema.parse(req.params);
  const datos = actInvSchema.parse(req.body);
  const actualizado = await actInv(id, datos);
  res.json(actualizado);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idInvSchema.parse(req.params);
  const eliminado = await elimInv(id);
  res.json(eliminado);
}

export { listar, obtenerPorId, crear, actualizar, eliminar };
