import { boolean, doublePrecision, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { ciudades } from "@/db/schemas/ciudades";

// Tabla en postgre
const sedes = pgTable("sedes", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  ciudadId: uuid("ciudad_id")
    .notNull()
    .references(() => ciudades.id, { onDelete: "restrict" }),
  activa: boolean("activa").notNull().default(true),
  direccion: text("direccion").notNull(),
  telefono: varchar("telefono", { length: 20 }).notNull(),
  latitud: doublePrecision("latitud").notNull(),
  longitud: doublePrecision("longitud").notNull(),
  imagenUrl: text("imagen_url"),
});

// Schemas de Validación
const selSedeSchema = createSelectSchema(sedes);

const crearSedeSchema = createInsertSchema(sedes, {
  nombre: (schema) => schema.trim().min(2).max(100),
  direccion: (schema) => schema.trim().min(5),
  telefono: (schema) => schema.trim().min(7).max(20),
  latitud: (schema) => schema.min(-90).max(90),
  longitud: (schema) => schema.min(-180).max(180),
}).omit({
  id: true,
});

const actSedeSchema = createUpdateSchema(sedes, {
  nombre: (schema) => schema.trim().min(2).max(100),
  direccion: (schema) => schema.trim().min(5),
  telefono: (schema) => schema.trim().min(7).max(20),
  latitud: (schema) => schema.min(-90).max(90),
  longitud: (schema) => schema.min(-180).max(180),
})
  .omit({
    id: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idSedeSchema = z.object({
  id: selSedeSchema.shape.id,
});

// Tipos inferidos
type Sede = z.infer<typeof selSedeSchema>;
type NuevaSede = z.infer<typeof crearSedeSchema>;
type ActSede = z.infer<typeof actSedeSchema>;

// Exportaciones
export {
  sedes,
  selSedeSchema,
  crearSedeSchema,
  actSedeSchema,
  idSedeSchema,
};

export type { Sede, NuevaSede, ActSede };
