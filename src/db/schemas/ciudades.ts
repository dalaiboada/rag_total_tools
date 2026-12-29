import { pgTable, unique, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { estados } from "@/db/schemas/estados";

// Tabla en postgre
const ciudades = pgTable(
  "ciudades",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nombre: varchar("nombre", { length: 30 }).notNull(),
    estadoId: uuid("estado_id")
      .notNull()
      .references(() => estados.id, { onDelete: "restrict" }),
  },
  (tabla) => [unique("ciudades_estado_id_nombre_key").on(tabla.estadoId, tabla.nombre)],
);

// Schemas de Validación
const selCiudadSchema = createSelectSchema(ciudades);

const crearCiudadSchema = createInsertSchema(ciudades, {
  nombre: (schema) => schema.trim().min(2).max(30),
}).omit({
  id: true,
});

const actCiudadSchema = createUpdateSchema(ciudades, {
  nombre: (schema) => schema.trim().min(2).max(30),
})
  .omit({
    id: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idCiudadSchema = z.object({
  id: selCiudadSchema.shape.id,
});

// Tipos inferidos
type Ciudad = z.infer<typeof selCiudadSchema>;
type NuevaCiudad = z.infer<typeof crearCiudadSchema>;
type ActCiudad = z.infer<typeof actCiudadSchema>;

// Exportaciones
export {
  ciudades,
  selCiudadSchema,
  crearCiudadSchema,
  actCiudadSchema,
  idCiudadSchema,
};

export type { Ciudad, NuevaCiudad, ActCiudad };
