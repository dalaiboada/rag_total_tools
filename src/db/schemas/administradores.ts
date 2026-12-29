import { boolean, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

// Tabla en postgre
const administradores = pgTable("administradores", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  apellido: varchar("apellido", { length: 100 }).notNull(),
  correo: varchar("correo", { length: 150 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  activo: boolean("activo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Schemas de Validación
const selAdminSchema = createSelectSchema(administradores);

const pubAdminSchema = selAdminSchema.omit({
  passwordHash: true,
});

const crearAdminSchema = createInsertSchema(administradores, {
  nombre: (schema) => schema.trim().min(2).max(100),
  apellido: (schema) => schema.trim().min(2).max(100),
  correo: (schema) => schema.trim().toLowerCase().email().max(150),
})
  .omit({
    id: true,
    passwordHash: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(100),
  });

const actAdminSchema = createUpdateSchema(administradores, {
  nombre: (schema) => schema.trim().min(2).max(100),
  apellido: (schema) => schema.trim().min(2).max(100),
  correo: (schema) => schema.trim().toLowerCase().email().max(150),
})
  .omit({
    id: true,
    passwordHash: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const actPerfilAdmSchema = createUpdateSchema(administradores, {
  nombre: (schema) => schema.trim().min(2).max(100),
  apellido: (schema) => schema.trim().min(2).max(100),
  correo: (schema) => schema.trim().toLowerCase().email().max(150),
})
  .omit({
    id: true,
    passwordHash: true,
    activo: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const loginAdminSchema = z.object({
  correo: z.string().trim().toLowerCase().email().max(150),
  password: z.string().min(1, "La contraseña es requerida"),
});

const claveAdminSchema = z.object({
  passwordActual: z.string().min(1, "La contraseña actual es requerida"),
  passwordNueva: z
    .string()
    .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
    .max(100),
});

const idAdminSchema = z.object({
  id: selAdminSchema.shape.id,
});

// Tipos inferidos
type Admin = z.infer<typeof selAdminSchema>;
type AdminPub = z.infer<typeof pubAdminSchema>;
type NuevoAdmin = z.infer<typeof crearAdminSchema>;
type ActAdmin = z.infer<typeof actAdminSchema>;
type ActPerfilAdm = z.infer<typeof actPerfilAdmSchema>;
type LoginAdmin = z.infer<typeof loginAdminSchema>;
type ClaveAdmin = z.infer<typeof claveAdminSchema>;

// Exportaciones
export {
  administradores,

  selAdminSchema,
  pubAdminSchema,
  crearAdminSchema,
  actAdminSchema,
  actPerfilAdmSchema,
  loginAdminSchema,
  claveAdminSchema,
  idAdminSchema,
};

export type {
  Admin,
  AdminPub,
  NuevoAdmin,
  ActAdmin,
  ActPerfilAdm,
  LoginAdmin,
  ClaveAdmin,
};
