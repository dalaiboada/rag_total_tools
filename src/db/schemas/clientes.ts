import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  doublePrecision,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

const TIPOS_DOC = ["V", "E", "J", "G", "P"] as const;

// Tabla en postgre
const clientes = pgTable(
  "clientes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    whatsappId: varchar("whatsapp_id", { length: 50 }).notNull().unique(),
    tipoDocumento: char("tipo_documento", { length: 1 }),
    numeroDocumento: varchar("numero_documento", { length: 20 }),
    nombreCompleto: varchar("nombre_completo", { length: 150 }),
    email: varchar("email", { length: 150 }).unique(),
    telefono: varchar("telefono", { length: 30 }).unique(),
    passwordHash: text("password_hash"),
    cuentaActiva: boolean("cuenta_activa").notNull().default(false),
    direccionEnvio: text("direccion_envio"),
    empresaEnvio: varchar("empresa_envio", { length: 100 }),
    latitud: doublePrecision("latitud"),
    longitud: doublePrecision("longitud"),
    botHabilitado: boolean("bot_habilitado").notNull().default(true),
    activo: boolean("activo").notNull().default(true),
    ultimoAcceso: timestamp("ultimo_acceso", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    check(
      "clientes_tipo_documento_check",
      sql`${tabla.tipoDocumento} IN ('V', 'E', 'J', 'G', 'P')`,
    ),
    unique("clientes_tipo_documento_numero_documento_key").on(
      tabla.tipoDocumento,
      tabla.numeroDocumento,
    ),
  ],
);

// Schemas de Validación
const selCliSchema = createSelectSchema(clientes);

const pubCliSchema = selCliSchema.omit({
  passwordHash: true,
});

const crearCliSchema = createInsertSchema(clientes, {
  whatsappId: (schema) => schema.trim().min(3).max(50),
  tipoDocumento: () => z.enum(TIPOS_DOC).nullable().optional(),
  numeroDocumento: (schema) =>
    schema.trim().regex(/^\d+$/, "El número de documento debe contener solo dígitos").max(20),
  nombreCompleto: (schema) => schema.trim().min(2).max(150),
  email: (schema) => schema.trim().toLowerCase().email().max(150),
  telefono: (schema) => schema.trim().min(7).max(30),
  latitud: (schema) => schema.min(-90).max(90).nullable().optional(),
  longitud: (schema) => schema.min(-180).max(180).nullable().optional(),
}).omit({
  id: true,
  passwordHash: true,
  ultimoAcceso: true,
  createdAt: true,
  updatedAt: true,
});

const regCliSchema = z.object({
  telefono: z.string().trim().min(7).max(30),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(100),
  nombreCompleto: z.string().trim().min(2).max(150),
  email: z.string().trim().toLowerCase().email().max(150).optional(),
  tipoDocumento: z.enum(TIPOS_DOC).optional(),
  numeroDocumento: z
    .string()
    .trim()
    .regex(/^\d+$/, "El número de documento debe contener solo dígitos")
    .max(20)
    .optional(),
  direccionEnvio: z.string().trim().min(5).optional(),
  empresaEnvio: z.string().trim().min(2).max(100).optional(),
});

const loginCliSchema = z.object({
  telefono: z.string().trim().min(7).max(30),
  password: z.string().min(1, "La contraseña es requerida"),
});

const claveCliSchema = z.object({
  passwordActual: z.string().min(1, "La contraseña actual es requerida"),
  passwordNueva: z
    .string()
    .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
    .max(100),
});

const actPerfilCliSchema = createUpdateSchema(clientes, {
  tipoDocumento: () => z.enum(TIPOS_DOC).nullable().optional(),
  numeroDocumento: (schema) =>
    schema.trim().regex(/^\d+$/, "El número de documento debe contener solo dígitos").max(20),
  nombreCompleto: (schema) => schema.trim().min(2).max(150),
  email: (schema) => schema.trim().toLowerCase().email().max(150),
  telefono: (schema) => schema.trim().min(7).max(30),
  latitud: (schema) => schema.min(-90).max(90).nullable().optional(),
  longitud: (schema) => schema.min(-180).max(180).nullable().optional(),
})
  .omit({
    id: true,
    whatsappId: true,
    passwordHash: true,
    cuentaActiva: true,
    botHabilitado: true,
    activo: true,
    ultimoAcceso: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const actCliSchema = createUpdateSchema(clientes, {
  tipoDocumento: () => z.enum(TIPOS_DOC).nullable().optional(),
  numeroDocumento: (schema) =>
    schema.trim().regex(/^\d+$/, "El número de documento debe contener solo dígitos").max(20),
  nombreCompleto: (schema) => schema.trim().min(2).max(150),
  email: (schema) => schema.trim().toLowerCase().email().max(150),
  telefono: (schema) => schema.trim().min(7).max(30),
  latitud: (schema) => schema.min(-90).max(90).nullable().optional(),
  longitud: (schema) => schema.min(-180).max(180).nullable().optional(),
})
  .omit({
    id: true,
    passwordHash: true,
    ultimoAcceso: true,
    createdAt: true,
    updatedAt: true,
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debe enviar al menos un campo para actualizar",
  });

const idCliSchema = z.object({
  id: selCliSchema.shape.id,
});

// Tipos inferidos
type Cliente = z.infer<typeof selCliSchema>;
type CliPub = z.infer<typeof pubCliSchema>;
type NuevoCli = z.infer<typeof crearCliSchema>;
type RegCli = z.infer<typeof regCliSchema>;
type LoginCli = z.infer<typeof loginCliSchema>;
type ClaveCli = z.infer<typeof claveCliSchema>;
type ActPerfilCli = z.infer<typeof actPerfilCliSchema>;
type ActCli = z.infer<typeof actCliSchema>;

// Exportaciones
export {
  clientes,

  selCliSchema,
  pubCliSchema,
  crearCliSchema,
  regCliSchema,
  loginCliSchema,
  claveCliSchema,
  actPerfilCliSchema,
  actCliSchema,
  idCliSchema,
};

export type {
  Cliente,
  CliPub,
  NuevoCli,
  RegCli,
  LoginCli,
  ClaveCli,
  ActPerfilCli,
  ActCli,
};
