import { sql } from "drizzle-orm";
import {
  check,
  customType,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  vector,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

import { productos } from "@/db/schemas/productos";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

const manualesChunks = pgTable(
  "manuales_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productoId: uuid("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    contenido: text("contenido").notNull(),
    embedding: vector("embedding", { dimensions: 1024 }),
    searchVector: tsvector("search_vector"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    index("idx_chunks_producto_index").on(tabla.productoId, tabla.chunkIndex),
    index("idx_chunks_embedding").using("hnsw", tabla.embedding.op("vector_cosine_ops")),
    index("idx_chunks_search_vector").using("gin", tabla.searchVector),
    unique("uq_producto_chunk_index").on(tabla.productoId, tabla.chunkIndex),
    check("chk_chunks_index", sql`${tabla.chunkIndex} >= 0`),
  ],
);

const selChunkSchema = createSelectSchema(manualesChunks);

const crearChunkSchema = createInsertSchema(manualesChunks, {
  chunkIndex: (schema) => schema.int().min(0, "El índice debe ser mayor o igual a 0"),
  contenido: (schema) => schema.trim().min(1, "El contenido no puede estar vacío"),
}).omit({
  id: true,
  embedding: true,
  searchVector: true,
  createdAt: true,
});

const actChunkSchema = createUpdateSchema(manualesChunks, {
  chunkIndex: (schema) => schema.int().min(0, "El índice debe ser mayor o igual a 0"),
  contenido: (schema) => schema.trim().min(1, "El contenido no puede estar vacío"),
})
  .omit({
    id: true,
    embedding: true,
    searchVector: true,
    createdAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const loteChunkSchema = z.object({
  productoId: selChunkSchema.shape.productoId,
  contenidos: z
    .array(z.string().trim().min(1, "Cada fragmento debe tener contenido"))
    .min(1, "Debe enviar al menos un fragmento"),
  reemplazar: z.boolean().optional().default(true),
});

const buscarChunkSchema = z.object({
  q: z.string().trim().min(1, "La consulta no puede estar vacía"),
  productoId: selChunkSchema.shape.productoId.optional(),
  limite: z.coerce.number().int().min(1).max(20).optional().default(5),
});

const idChunkSchema = z.object({
  id: selChunkSchema.shape.id,
});

const prodChunkSchema = z.object({
  productoId: selChunkSchema.shape.productoId,
});

type Chunk = z.infer<typeof selChunkSchema>;
type NuevoChunk = z.infer<typeof crearChunkSchema>;
type ActChunk = z.infer<typeof actChunkSchema>;
type LoteChunk = z.infer<typeof loteChunkSchema>;
type BuscarChunk = z.infer<typeof buscarChunkSchema>;
type ChunkBusq = Chunk & { similitud: number };

export {
  manualesChunks,
  selChunkSchema,
  crearChunkSchema,
  actChunkSchema,
  loteChunkSchema,
  buscarChunkSchema,
  idChunkSchema,
  prodChunkSchema,
};

export type {
  Chunk,
  NuevoChunk,
  ActChunk,
  LoteChunk,
  BuscarChunk,
  ChunkBusq,
};
