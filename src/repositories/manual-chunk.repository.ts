import { asc, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { manualesChunks } from "@/db/schemas";

import type { ActChunk, Chunk, ChunkBusq, NuevoChunk } from "@/db/schemas";

async function listarChunks(filtros?: { productoId?: string }): Promise<Chunk[]> {
  const consulta = db.select().from(manualesChunks);

  if (filtros?.productoId) {
    return consulta
      .where(eq(manualesChunks.productoId, filtros.productoId))
      .orderBy(asc(manualesChunks.chunkIndex));
  }

  return consulta.orderBy(asc(manualesChunks.productoId), asc(manualesChunks.chunkIndex));
}

async function buscarChunkId(id: string): Promise<Chunk | null> {
  const [chunk] = await db
    .select()
    .from(manualesChunks)
    .where(eq(manualesChunks.id, id))
    .limit(1);

  return chunk ?? null;
}

async function crearChunk(
  datos: NuevoChunk & { embedding?: number[] },
): Promise<Chunk> {
  const [creado] = await db.insert(manualesChunks).values(datos).returning();
  return creado;
}

async function crearChunksLote(
  productoId: string,
  items: Array<NuevoChunk & { embedding: number[] }>,
  reemplazar: boolean,
): Promise<Chunk[]> {
  return db.transaction(async (tx) => {
    if (reemplazar) {
      await tx.delete(manualesChunks).where(eq(manualesChunks.productoId, productoId));
    }

    return tx.insert(manualesChunks).values(items).returning();
  });
}

async function actChunk(
  id: string,
  datos: ActChunk & { embedding?: number[] },
): Promise<Chunk | null> {
  const [actualizado] = await db
    .update(manualesChunks)
    .set(datos)
    .where(eq(manualesChunks.id, id))
    .returning();

  return actualizado ?? null;
}

async function elimChunk(id: string): Promise<Chunk | null> {
  const [eliminado] = await db
    .delete(manualesChunks)
    .where(eq(manualesChunks.id, id))
    .returning();

  return eliminado ?? null;
}

async function elimChunksProd(productoId: string): Promise<Chunk[]> {
  return db
    .delete(manualesChunks)
    .where(eq(manualesChunks.productoId, productoId))
    .returning();
}

/**
 * Busca fragmentos de manuales (`manualesChunks`) relevantes para una consulta combinando
 * similitud de significado (70 %) y coincidencia de palabras en español (30 %).
 *
 * @param consulta - Texto de búsqueda en español para priorizar coincidencias exactas o por raíz.
 * @param vector - Representación numérica de la consulta (debe tener la misma longitud que los vectores guardados).
 * @param filtros - Parámetros opcionales de filtrado y paginación.
 * @param filtros.productoId - Si se indica, limita la búsqueda a los manuales de ese producto.
 * @param filtros.limite - Cantidad máxima de fragmentos a devolver. Por defecto es `5`.
 * @returns Promesa con los fragmentos ordenados de mayor a menor relevancia.
 *
 * @remarks
 * Verifica que `vector` no esté vacío y coincida con el tamaño esperado por la base de datos.
 *
 * @example
 * const resultados = await buscarChunksRag(
 *   "cómo calibrar la válvula",
 *   embeddingConsulta,
 *   { productoId: "prod-123", limite: 3 },
 * );
 */
async function buscarChunksRag(
  consulta: string,
  vector: number[],
  filtros?: { productoId?: string; limite?: number },
): Promise<ChunkBusq[]> {
  const vectorTxt = `[${vector.join(",")}]`;
  const limite = filtros?.limite ?? 5;
  const similitud = sql<number>`(
    0.7 * COALESCE(1 - (${manualesChunks.embedding} <=> ${vectorTxt}::vector), 0) +
    0.3 * ts_rank(${manualesChunks.searchVector}, plainto_tsquery('spanish', ${consulta}))
  )::double precision`;

  const seleccion = db
    .select({
      id: manualesChunks.id,
      productoId: manualesChunks.productoId,
      chunkIndex: manualesChunks.chunkIndex,
      contenido: manualesChunks.contenido,
      embedding: manualesChunks.embedding,
      searchVector: manualesChunks.searchVector,
      createdAt: manualesChunks.createdAt,
      similitud,
    })
    .from(manualesChunks);

  if (filtros?.productoId) {
    return seleccion
      .where(eq(manualesChunks.productoId, filtros.productoId))
      .orderBy(desc(similitud))
      .limit(limite);
  }

  return seleccion.orderBy(desc(similitud)).limit(limite);
}

export {
  listarChunks,
  buscarChunkId,
  crearChunk,
  crearChunksLote,
  actChunk,
  elimChunk,
  elimChunksProd,
  buscarChunksRag,
};
