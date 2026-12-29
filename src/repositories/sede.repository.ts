import { and, asc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { sedes } from "@/db/schemas";
import type { ActSede, NuevaSede, Sede } from "@/db/schemas";

async function listarSedes(filtros?: {
  soloActivas?: boolean;
  ciudadId?: string;
}): Promise<Sede[]> {
  const condiciones: SQL[] = [];

  if (filtros?.soloActivas) {
    condiciones.push(eq(sedes.activa, true));
  }

  if (filtros?.ciudadId) {
    condiciones.push(eq(sedes.ciudadId, filtros.ciudadId));
  }

  const consulta = db.select().from(sedes);
  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones)).orderBy(asc(sedes.nombre));
  }

  return consulta.orderBy(asc(sedes.nombre));
}

async function buscarSedeId(id: string): Promise<Sede | null> {
  const [sede] = await db
    .select()
    .from(sedes)
    .where(eq(sedes.id, id))
    .limit(1);

  return sede ?? null;
}

async function crearSede(datos: NuevaSede): Promise<Sede> {
  const [creada] = await db.insert(sedes).values(datos).returning();
  return creada;
}

async function actSede(id: string, datos: ActSede): Promise<Sede | null> {
  const [actualizada] = await db
    .update(sedes)
    .set(datos)
    .where(eq(sedes.id, id))
    .returning();

  return actualizada ?? null;
}

async function elimSede(id: string): Promise<Sede | null> {
  const [eliminada] = await db
    .delete(sedes)
    .where(eq(sedes.id, id))
    .returning();

  return eliminada ?? null;
}

export {
  listarSedes,
  buscarSedeId,
  crearSede,
  actSede,
  elimSede,
};
