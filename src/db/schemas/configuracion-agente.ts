import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

// Tabla en postgre
const configAgente = pgTable(
  "configuracion_agente",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activo: boolean("activo").notNull().default(true),
    nombreAgente: varchar("nombre_agente", { length: 100 })
      .notNull()
      .default("Asistente Total Tools"),
    systemPrompt: text("system_prompt").notNull(),
    maxMsgsHist: integer("max_mensajes_historial").notNull().default(10),
    temperatura: doublePrecision("temperatura").notNull().default(0.2),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    check(
      "configuracion_agente_max_mensajes_check",
      sql`${tabla.maxMsgsHist} >= 0`,
    ),
    check(
      "configuracion_agente_temperatura_check",
      sql`${tabla.temperatura} >= 0 AND ${tabla.temperatura} <= 2`,
    ),
  ],
);

// Schemas de Validación
const selAgenteSchema = createSelectSchema(configAgente);

const crearAgenteSchema = createInsertSchema(configAgente, {
  nombreAgente: z.string().min(1).max(100).optional(),
  systemPrompt: z.string().min(1),
  maxMsgsHist: z.number().int().min(0).optional(),
  temperatura: z.number().min(0).max(2).optional(),
}).omit({
  id: true,
  updatedAt: true,
});

const actAgenteSchema = createUpdateSchema(configAgente, {
  nombreAgente: z.string().min(1).max(100).optional(),
  systemPrompt: z.string().min(1).optional(),
  maxMsgsHist: z.number().int().min(0).optional(),
  temperatura: z.number().min(0).max(2).optional(),
}).omit({
  id: true,
  updatedAt: true,
});

// Tipos inferidos
type ConfigAgente = z.infer<typeof selAgenteSchema>;
type NuevaConfigAgente = z.infer<typeof crearAgenteSchema>;
type ActConfigAgente = z.infer<typeof actAgenteSchema>;

export {
  configAgente,
  selAgenteSchema,
  crearAgenteSchema,
  actAgenteSchema,
};
export type { ConfigAgente, NuevaConfigAgente, ActConfigAgente };
