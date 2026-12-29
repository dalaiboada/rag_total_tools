import * as chunkRepo from "@/repositories/manual-chunk.repository";
import { buscarProdId } from "@/repositories/producto.repository";
import { vectorizarDoc, vectorizarDocs, vectorizarQuery } from "@/services/embeddings.service";
import { ErrorApi } from "@/utils/error-api";

import type {
  ActChunk,
  BuscarChunk,
  Chunk,
  ChunkBusq,
  LoteChunk,
  NuevoChunk,
} from "@/db/schemas";

async function obtenerChunks(filtros?: { productoId?: string }): Promise<Chunk[]> {
  return chunkRepo.listarChunks(filtros);
}

async function obtenerChunkId(id: string): Promise<Chunk> {
  const chunk = await chunkRepo.buscarChunkId(id);
  if (!chunk) {
    throw new ErrorApi(404, "Fragmento de manual no encontrado");
  }

  return chunk;
}

/**
 * Crea un fragmento de manual y genera su embedding automáticamente.
 *
 * @param datos - Datos del fragmento a crear.
 * @returns Fragmento creado con su vector.
 */
async function crearChunk(datos: NuevoChunk): Promise<Chunk> {
  await verificarProd(datos.productoId);
  const embedding = await vectorizarDoc(datos.contenido);

  return chunkRepo.crearChunk({ ...datos, embedding });
}

/**
 * Vectoriza e indexa en lote los fragmentos de un manual de producto.
 *
 * @param datos - Producto destino, textos y bandera de reemplazo.
 * @returns Lista de fragmentos creados.
 */
async function indexarManual(datos: LoteChunk): Promise<Chunk[]> {
  await verificarProd(datos.productoId);
  const vectores = await vectorizarDocs(datos.contenidos);

  const items = datos.contenidos.map((contenido, idx) => ({
    productoId: datos.productoId,
    chunkIndex: idx,
    contenido,
    embedding: vectores[idx],
  }));

  return chunkRepo.crearChunksLote(datos.productoId, items, datos.reemplazar);
}

/**
 * Actualiza un fragmento y regenera su embedding si cambia el contenido.
 *
 * @param id - UUID del fragmento.
 * @param datos - Campos a actualizar.
 * @returns Fragmento actualizado.
 */
async function actChunk(id: string, datos: ActChunk): Promise<Chunk> {
  if (datos.productoId) {
    await verificarProd(datos.productoId);
  }

  const embedding = datos.contenido
    ? await vectorizarDoc(datos.contenido)
    : undefined;

  const actualizado = await chunkRepo.actChunk(id, { ...datos, embedding });
  if (!actualizado) {
    throw new ErrorApi(404, "Fragmento de manual no encontrado");
  }

  return actualizado;
}

async function elimChunk(id: string): Promise<Chunk> {
  const eliminado = await chunkRepo.elimChunk(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Fragmento de manual no encontrado");
  }

  return eliminado;
}

/**
 * Elimina todos los fragmentos asociados a un producto.
 *
 * @param productoId - UUID del producto.
 * @returns Lista de fragmentos eliminados.
 */
async function elimChunksProd(productoId: string): Promise<Chunk[]> {
  await verificarProd(productoId);
  return chunkRepo.elimChunksProd(productoId);
}

/**
 * Realiza una búsqueda híbrida (semántica y léxica) sobre los fragmentos.
 *
 * @param datos - Consulta, producto opcional y límite de resultados.
 * @returns Fragmentos ordenados por similitud descendente.
 */
async function buscarChunks(datos: BuscarChunk): Promise<ChunkBusq[]> {
  if (datos.productoId) {
    await verificarProd(datos.productoId);
  }

  const vector = await vectorizarQuery(datos.q);
  return chunkRepo.buscarChunksRag(datos.q, vector, {
    productoId: datos.productoId,
    limite: datos.limite,
  });
}

// --- Internos ---

async function verificarProd(productoId: string): Promise<void> {
  const producto = await buscarProdId(productoId);
  if (!producto) {
    throw new ErrorApi(404, "Producto no encontrado");
  }
}

export {
  obtenerChunks,
  obtenerChunkId,
  crearChunk,
  indexarManual,
  actChunk,
  elimChunk,
  elimChunksProd,
  buscarChunks,
};
