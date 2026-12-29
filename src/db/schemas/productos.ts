import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  vector,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { subcategorias } from "@/db/schemas/subcategorias";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

const especProdSchema = z.union([
  z.record(z.string(), z.string()),
  z.record(z.string(), z.record(z.string(), z.string())),
]);

type EspecProd = z.infer<typeof especProdSchema>;

// Tabla en postgre
const productos = pgTable(
  "productos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sku: varchar("sku", { length: 50 }).notNull().unique(),
    subcategoriaId: uuid("subcategoria_id")
      .notNull()
      .references(() => subcategorias.id, { onDelete: "restrict" }),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion"),
    precio: numeric("precio", { precision: 10, scale: 2 }).notNull(),
    activo: boolean("activo").notNull().default(true),
    anchoCm: numeric("ancho_cm", { precision: 8, scale: 2 }).notNull(),
    largoCm: numeric("largo_cm", { precision: 8, scale: 2 }).notNull(),
    altoCm: numeric("alto_cm", { precision: 8, scale: 2 }).notNull(),
    pesoKg: numeric("peso_kg", { precision: 8, scale: 3 }).notNull(),
    imagenes: jsonb("imagenes").$type<string[]>().notNull().default([]),
    caracteristicas: jsonb("caracteristicas").$type<string[]>().notNull().default([]),
    especificaciones: jsonb("especificaciones").$type<EspecProd>().notNull().default({}),
    incluye: jsonb("incluye").$type<string[]>().notNull().default([]),
    manualUrl: text("manual_url"),
    embedding: vector("embedding", { dimensions: 1024 }),
    searchVector: tsvector("search_vector"),
    vendidos: integer("vendidos").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    index("idx_productos_subcategoria_activo").on(tabla.subcategoriaId, tabla.activo),
    index("idx_productos_embedding").using("hnsw", tabla.embedding.op("vector_cosine_ops")),
    index("idx_productos_search_vector").using("gin", tabla.searchVector),
    check("chk_productos_precio", sql`${tabla.precio} >= 0`),
    check("chk_productos_ancho_cm", sql`${tabla.anchoCm} > 0`),
    check("chk_productos_largo_cm", sql`${tabla.largoCm} > 0`),
    check("chk_productos_alto_cm", sql`${tabla.altoCm} > 0`),
    check("chk_productos_peso_kg", sql`${tabla.pesoKg} > 0`),
    check("chk_productos_vendidos", sql`${tabla.vendidos} >= 0`),
  ],
);

const validarDecimalNoNegativo = (valor: string): boolean =>
  /^\d+(?:\.\d{1,2})?$/.test(valor) && Number(valor) >= 0;

const validarDecimalPositivo = (decimales: number) => (valor: string): boolean =>
  new RegExp(`^\\d+(?:\\.\\d{1,${decimales}})?$`).test(valor) && Number(valor) > 0;

// Schemas de Validación
const selProdSchema = createSelectSchema(productos, {
  especificaciones: () => especProdSchema,
});

const crearProdSchema = createInsertSchema(productos, {
  sku: (schema) => schema.trim().min(2).max(50),
  nombre: (schema) => schema.trim().min(2),
  precio: (schema) => schema.refine(validarDecimalNoNegativo, "El precio debe ser un número mayor o igual a 0"),
  anchoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El ancho debe ser mayor a 0"),
  largoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El largo debe ser mayor a 0"),
  altoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El alto debe ser mayor a 0"),
  pesoKg: (schema) => schema.refine(validarDecimalPositivo(3), "El peso debe ser mayor a 0"),
  especificaciones: () => especProdSchema.optional(),
  vendidos: (schema) => schema.int().min(0).optional(),
}).omit({
  id: true,
  embedding: true,
  searchVector: true,
  createdAt: true,
  updatedAt: true,
});

const actProdSchema = createUpdateSchema(productos, {
  sku: (schema) => schema.trim().min(2).max(50),
  nombre: (schema) => schema.trim().min(2),
  precio: (schema) => schema.refine(validarDecimalNoNegativo, "El precio debe ser un número mayor o igual a 0"),
  anchoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El ancho debe ser mayor a 0"),
  largoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El largo debe ser mayor a 0"),
  altoCm: (schema) => schema.refine(validarDecimalPositivo(2), "El alto debe ser mayor a 0"),
  pesoKg: (schema) => schema.refine(validarDecimalPositivo(3), "El peso debe ser mayor a 0"),
  especificaciones: () => especProdSchema.optional(),
  vendidos: (schema) => schema.int().min(0),
})
  .omit({
    id: true,
    embedding: true,
    searchVector: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idProdSchema = z.object({
  id: selProdSchema.shape.id,
});

const skuProdSchema = z.object({
  sku: selProdSchema.shape.sku,
});

// Tipos inferidos
type Producto = z.infer<typeof selProdSchema>;
type NuevoProd = z.infer<typeof crearProdSchema>;
type ActProd = z.infer<typeof actProdSchema>;

interface ProductoPublico
  extends Omit<
    Producto,
    "id" | "subcategoriaId" | "embedding" | "searchVector" | "createdAt" | "updatedAt"
  > {
  categoria: string;
  subcategoria: string;
}

// Exportaciones
export {
  productos,
  especProdSchema,
  selProdSchema,
  crearProdSchema,
  actProdSchema,
  idProdSchema,
  skuProdSchema,
};

export type { Producto, NuevoProd, ActProd, EspecProd, ProductoPublico };
