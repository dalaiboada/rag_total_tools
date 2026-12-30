import { sql } from "drizzle-orm";
import {
  check,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { conversaciones } from "@/db/schemas/conversaciones";

const ROLES_MSG = ["usuario", "asistente", "sistema"] as const;

// Tabla en postgre
const mensajesConv = pgTable(
  "mensajes_conversacion",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversacionId: uuid("conversacion_id")
      .notNull()
      .references(() => conversaciones.id, { onDelete: "cascade" }),
    rol: varchar("rol", { length: 20 }).notNull(),
    contenido: text("contenido").notNull(),
    contextoUsado: jsonb("contexto_usado").$type<Record<string, unknown>>(),
    modeloLlm: varchar("modelo_llm", { length: 100 }),
    latenciaMs: integer("latencia_ms"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabla) => [
    check(
      "mensajes_conversacion_rol_check",
      sql`${tabla.rol} IN ('usuario', 'asistente', 'sistema')`,
    ),
  ],
);

// Schemas de Validación
const selMsgConvSchema = createSelectSchema(mensajesConv);

const crearMsgConvSchema = createInsertSchema(mensajesConv, {
  rol: z.enum(ROLES_MSG),
  contenido: z.string().min(1),
}).omit({
  id: true,
  createdAt: true,
});

const idMsgConvSchema = z.object({
  id: z.string().uuid(),
});

// Tipos inferidos
type MensajeConv = z.infer<typeof selMsgConvSchema>;
type NuevoMsgConv = z.infer<typeof crearMsgConvSchema>;

export {
  mensajesConv,
  selMsgConvSchema,
  crearMsgConvSchema,
  idMsgConvSchema,
};
export type { MensajeConv, NuevoMsgConv };
