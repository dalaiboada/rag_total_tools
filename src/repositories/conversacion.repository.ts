import { and, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { conversaciones } from "@/db/schemas";
import type { ActConv, Conversacion, NuevaConv } from "@/db/schemas";

type FiltrosConv = {
  clienteId?: string;
  estado?: "activa" | "pausada" | "cerrada";
};

async function listarConvs(filtros: FiltrosConv = {}): Promise<Conversacion[]> {
  const condiciones: SQL[] = [];

  if (filtros.clienteId) {
    condiciones.push(eq(conversaciones.clienteId, filtros.clienteId));
  }

  if (filtros.estado) {
    condiciones.push(eq(conversaciones.estado, filtros.estado));
  }

  const consulta = db.select().from(conversaciones);
  if (condiciones.length > 0) {
    return consulta
      .where(and(...condiciones))
      .orderBy(desc(conversaciones.ultimoMensajeAt), desc(conversaciones.createdAt));
  }

  return consulta.orderBy(
    desc(conversaciones.ultimoMensajeAt),
    desc(conversaciones.createdAt),
  );
}

async function buscarConvId(id: string): Promise<Conversacion | null> {
  const [conv] = await db
    .select()
    .from(conversaciones)
    .where(eq(conversaciones.id, id))
    .limit(1);

  return conv ?? null;
}

async function buscarConvActiva(clienteId: string): Promise<Conversacion | null> {
  const [conv] = await db
    .select()
    .from(conversaciones)
    .where(
      and(
        eq(conversaciones.clienteId, clienteId),
        eq(conversaciones.estado, "activa"),
      ),
    )
    .orderBy(desc(conversaciones.createdAt))
    .limit(1);

  return conv ?? null;
}

async function crearConv(datos: NuevaConv): Promise<Conversacion> {
  const [creada] = await db.insert(conversaciones).values(datos).returning();
  return creada;
}

async function actConv(id: string, datos: ActConv): Promise<Conversacion | null> {
  const [actualizada] = await db
    .update(conversaciones)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(conversaciones.id, id))
    .returning();

  return actualizada ?? null;
}

async function elimConv(id: string): Promise<Conversacion | null> {
  const [eliminada] = await db
    .delete(conversaciones)
    .where(eq(conversaciones.id, id))
    .returning();

  return eliminada ?? null;
}

export {
  listarConvs,
  buscarConvId,
  buscarConvActiva,
  crearConv,
  actConv,
  elimConv,
};
export type { FiltrosConv };
