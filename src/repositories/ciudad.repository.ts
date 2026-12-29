import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ciudades } from "@/db/schemas";
import type { ActCiudad, Ciudad, NuevaCiudad } from "@/db/schemas";

async function listarCiudades(estadoId?: string): Promise<Ciudad[]> {
  const consulta = db.select().from(ciudades);
  if (estadoId) {
    return consulta.where(eq(ciudades.estadoId, estadoId)).orderBy(asc(ciudades.nombre));
  }

  return consulta.orderBy(asc(ciudades.nombre));
}

async function buscarCiudadId(id: string): Promise<Ciudad | null> {
  const [ciudad] = await db
    .select()
    .from(ciudades)
    .where(eq(ciudades.id, id))
    .limit(1);

  return ciudad ?? null;
}

async function crearCiudad(datos: NuevaCiudad): Promise<Ciudad> {
  const [creada] = await db.insert(ciudades).values(datos).returning();
  return creada;
}

async function actCiudad(id: string, datos: ActCiudad): Promise<Ciudad | null> {
  const [actualizada] = await db
    .update(ciudades)
    .set(datos)
    .where(eq(ciudades.id, id))
    .returning();

  return actualizada ?? null;
}

async function elimCiudad(id: string): Promise<Ciudad | null> {
  const [eliminada] = await db
    .delete(ciudades)
    .where(eq(ciudades.id, id))
    .returning();

  return eliminada ?? null;
}

export {
  listarCiudades,
  buscarCiudadId,
  crearCiudad,
  actCiudad,
  elimCiudad,
};
