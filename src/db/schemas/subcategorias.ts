import { boolean, index, pgTable, timestamp, unique, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { categorias } from "@/db/schemas/categorias";

// Tabla en postgre
const subcategorias = pgTable(
  "subcategorias",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoriaId: uuid("categoria_id")
      .notNull()
      .references(() => categorias.id, { onDelete: "restrict" }),
    nombre: varchar("nombre", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    activa: boolean("activa").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    index("idx_subcategorias_categoria_id").on(tabla.categoriaId),
    unique("uq_categoria_subcategoria_nombre").on(tabla.categoriaId, tabla.nombre),
  ],
);

// Schemas de Validación
const selSubcatSchema = createSelectSchema(subcategorias);

const crearSubcatSchema = createInsertSchema(subcategorias, {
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

const actSubcatSchema = createUpdateSchema(subcategorias, {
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

const idSubcatSchema = z.object({
  id: selSubcatSchema.shape.id,
});

const slugSubcatSchema = z.object({
  slug: selSubcatSchema.shape.slug,
});

// Tipos inferidos
type Subcategoria = z.infer<typeof selSubcatSchema>;
type NuevaSubcat = z.infer<typeof crearSubcatSchema>;
type ActSubcat = z.infer<typeof actSubcatSchema>;

// Exportaciones
export {
  subcategorias,
  selSubcatSchema,
  crearSubcatSchema,
  actSubcatSchema,
  idSubcatSchema,
  slugSubcatSchema,
};

export type { Subcategoria, NuevaSubcat, ActSubcat };
