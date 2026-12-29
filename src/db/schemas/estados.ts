import { pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

// Tabla en postgre
const estados = pgTable("estados", {
  id: uuid("id").primaryKey().defaultRandom(),
  codigoIso: varchar("codigo_iso", { length: 10 }).notNull().unique(),
  nombre: varchar("nombre", { length: 100 }).notNull().unique(),
});

// Schemas de Validación
const selEstadoSchema = createSelectSchema(estados);

const crearEstadoSchema = createInsertSchema(estados, {
  codigoIso: (schema) => schema.trim().min(2).max(10).toUpperCase(),
  nombre: (schema) => schema.trim().min(2).max(100),
}).omit({
  id: true,
});

const actEstadoSchema = createUpdateSchema(estados, {
  codigoIso: (schema) => schema.trim().min(2).max(10).toUpperCase(),
  nombre: (schema) => schema.trim().min(2).max(100),
})
  .omit({
    id: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idEstadoSchema = z.object({
  id: selEstadoSchema.shape.id,
});

// Tipos inferidos
type Estado = z.infer<typeof selEstadoSchema>;
type NuevoEstado = z.infer<typeof crearEstadoSchema>;
type ActEstado = z.infer<typeof actEstadoSchema>;

// Exportaciones
export {
  estados,
  selEstadoSchema,
  crearEstadoSchema,
  actEstadoSchema,
  idEstadoSchema,
};

export type { Estado, NuevoEstado, ActEstado };
