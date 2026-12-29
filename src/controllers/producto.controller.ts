import { Request, Response } from "express";
import {
  actProdSchema,
  crearProdSchema,
  idProdSchema,
  idSubcatSchema,
  skuProdSchema,
} from "@/db/schemas";
import {
  actProd,
  crearProd,
  elimProd,
  obtenerProdId,
  obtenerProdSku,
  obtenerProds,
  obtenerMasVendidos,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const soloActivos = req.query.activos === "true";
  const subcategoriaId = req.query.subcategoriaId
    ? idSubcatSchema.shape.id.parse(req.query.subcategoriaId)
    : undefined;

  const lista = await obtenerProds({ soloActivos, subcategoriaId });
  res.json(lista);
}

async function masVendidos(req: Request, res: Response): Promise<void> {
  const limiteRaw = req.query.limite ? Number(req.query.limite) : undefined;
  const limite =
    limiteRaw && Number.isInteger(limiteRaw) && limiteRaw > 0
      ? Math.min(limiteRaw, 50)
      : undefined;

  const lista = await obtenerMasVendidos(limite);
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idProdSchema.parse(req.params);
  const producto = await obtenerProdId(id);
  res.json(producto);
}

async function obtenerPorSku(req: Request, res: Response): Promise<void> {
  const { sku } = skuProdSchema.parse(req.params);
  const producto = await obtenerProdSku(sku);
  res.json(producto);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearProdSchema.parse(req.body);
  const creado = await crearProd(datos);
  res.status(201).json(creado);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idProdSchema.parse(req.params);
  const datos = actProdSchema.parse(req.body);
  const actualizado = await actProd(id, datos);
  res.json(actualizado);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idProdSchema.parse(req.params);
  const eliminado = await elimProd(id);
  res.json(eliminado);
}

export { listar, masVendidos, obtenerPorId, obtenerPorSku, crear, actualizar, eliminar };
