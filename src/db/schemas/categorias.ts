import { boolean, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

// Tabla en postgre
const categorias = pgTable("categorias", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: varchar("nombre", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  activa: boolean("activa").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Schemas de Validación
const selCatSchema = createSelectSchema(categorias);

const crearCatSchema = createInsertSchema(categorias, {
  nombre: (schema) => schema.trim().min(2).max(100),
  slug: (schema) =>
    schema
      .trim()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "El slug solo puede contener minúsculas, números y guiones")
      .optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

const actCatSchema = createUpdateSchema(categorias, {
  nombre: (schema) => schema.trim().min(2).max(100),
  slug: (schema) =>
    schema
      .trim()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "El slug solo puede contener minúsculas, números y guiones"),
})
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idCatSchema = z.object({
  id: selCatSchema.shape.id,
});

const slugCatSchema = z.object({
  slug: selCatSchema.shape.slug,
});

// Tipos inferidos
type Categoria = z.infer<typeof selCatSchema>;
type NuevaCat = z.infer<typeof crearCatSchema>;
type ActCat = z.infer<typeof actCatSchema>;

// Exportaciones
export {
  categorias,

  selCatSchema,
  crearCatSchema,
  actCatSchema,
  idCatSchema,
  slugCatSchema,
};

export type { Categoria, NuevaCat, ActCat };
