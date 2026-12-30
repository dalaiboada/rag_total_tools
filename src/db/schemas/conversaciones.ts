import { sql } from "drizzle-orm";
import { check, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { clientes } from "@/db/schemas/clientes";

const ESTADOS_CONV = ["activa", "pausada", "cerrada"] as const;

// Tabla en postgre
const conversaciones = pgTable(
  "conversaciones",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clienteId: uuid("cliente_id")
      .notNull()
      .references(() => clientes.id, { onDelete: "cascade" }),
    estado: varchar("estado", { length: 20 }).notNull().default("activa"),
    ultimoMensajeAt: timestamp("ultimo_mensaje_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    check(
      "conversaciones_estado_check",
      sql`${tabla.estado} IN ('activa', 'pausada', 'cerrada')`,
    ),
  ],
);

// Schemas de Validación
const selConvSchema = createSelectSchema(conversaciones);

const crearConvSchema = createInsertSchema(conversaciones, {
  estado: z.enum(ESTADOS_CONV).optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

const actConvSchema = createUpdateSchema(conversaciones, {
  estado: z.enum(ESTADOS_CONV).optional(),
}).omit({
  id: true,
  clienteId: true,
  createdAt: true,
  updatedAt: true,
});

const idConvSchema = z.object({
  id: z.string().uuid(),
});

// Tipos inferidos
type Conversacion = z.infer<typeof selConvSchema>;
type NuevaConv = z.infer<typeof crearConvSchema>;
type ActConv = z.infer<typeof actConvSchema>;

export {
  conversaciones,
  selConvSchema,
  crearConvSchema,
  actConvSchema,
  idConvSchema,
};
export type { Conversacion, NuevaConv, ActConv };
