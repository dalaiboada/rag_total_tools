import { sql } from "drizzle-orm";
import { check, integer, pgTable, unique, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { productos } from "@/db/schemas/productos";
import { sedes } from "@/db/schemas/sedes";

// Tabla en postgre
const inventarios = pgTable(
  "inventarios",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productoId: uuid("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    sedeId: uuid("sede_id")
      .notNull()
      .references(() => sedes.id, { onDelete: "cascade" }),
    cantidad: integer("cantidad").notNull().default(0),
    stockMinimo: integer("stock_minimo").default(5),
  },
  (tabla) => [
    unique("inventarios_producto_id_sede_id_key").on(tabla.productoId, tabla.sedeId),
    check("chk_inventarios_cantidad", sql`${tabla.cantidad} >= 0`),
  ],
);

// Schemas de Validación
const selInvSchema = createSelectSchema(inventarios);

const crearInvSchema = createInsertSchema(inventarios, {
  cantidad: (schema) => schema.int().min(0),
  stockMinimo: (schema) => schema.int().min(0),
}).omit({
  id: true,
});

const actInvSchema = createUpdateSchema(inventarios, {
  cantidad: (schema) => schema.int().min(0),
  stockMinimo: (schema) => schema.int().min(0),
})
  .omit({
    id: true,
    productoId: true,
    sedeId: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idInvSchema = z.object({
  id: selInvSchema.shape.id,
});

// Tipos inferidos
type Inventario = z.infer<typeof selInvSchema>;
type NuevoInv = z.infer<typeof crearInvSchema>;
type ActInv = z.infer<typeof actInvSchema>;

// Exportaciones
export {
  inventarios,
  selInvSchema,
  crearInvSchema,
  actInvSchema,
  idInvSchema,
};

export type { Inventario, NuevoInv, ActInv };
