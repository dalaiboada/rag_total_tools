import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { estados } from "@/db/schemas";
import type { ActEstado, Estado, NuevoEstado } from "@/db/schemas";

async function listarEstados(): Promise<Estado[]> {
  return db.select().from(estados).orderBy(asc(estados.nombre));
}

async function buscarEstadoId(id: string): Promise<Estado | null> {
  const [estado] = await db
    .select()
    .from(estados)
    .where(eq(estados.id, id))
    .limit(1);

  return estado ?? null;
}

async function crearEstado(datos: NuevoEstado): Promise<Estado> {
  const [creado] = await db.insert(estados).values(datos).returning();
  return creado;
}

async function actEstado(id: string, datos: ActEstado): Promise<Estado | null> {
  const [actualizado] = await db
    .update(estados)
    .set(datos)
    .where(eq(estados.id, id))
    .returning();

  return actualizado ?? null;
}

async function elimEstado(id: string): Promise<Estado | null> {
  const [eliminado] = await db
    .delete(estados)
    .where(eq(estados.id, id))
    .returning();

  return eliminado ?? null;
}

export {
  listarEstados,
  buscarEstadoId,
  crearEstado,
  actEstado,
  elimEstado,
};
