import { Request, Response } from "express";

import {
  buscarChunkSchema,
  idChunkSchema,
  prodChunkSchema,
} from "@/db/schemas";
import {
  buscarChunks,
  obtenerChunkId,
  obtenerChunks,
} from "@/services";

async function listar(req: Request, res: Response): Promise<void> {
  const productoId = req.query.productoId
    ? prodChunkSchema.shape.productoId.parse(req.query.productoId)
    : undefined;

  const lista = await obtenerChunks({ productoId });
  res.json(lista);
}

async function listarPorProd(req: Request, res: Response): Promise<void> {
  const { productoId } = prodChunkSchema.parse(req.params);
  const lista = await obtenerChunks({ productoId });
  res.json(lista);
}

async function buscar(req: Request, res: Response): Promise<void> {
  const datos = buscarChunkSchema.parse(req.query);
  const resultados = await buscarChunks(datos);
  res.json(resultados);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idChunkSchema.parse(req.params);
  const chunk = await obtenerChunkId(id);
  res.json(chunk);
}

export {
  listar,
  listarPorProd,
  buscar,
  obtenerPorId,
};
