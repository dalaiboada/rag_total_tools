import { and, eq, lte, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { inventarios } from "@/db/schemas";
import type { ActInv, Inventario, NuevoInv } from "@/db/schemas";

async function listarInvs(filtros?: {
  productoId?: string;
  sedeId?: string;
  bajoStock?: boolean;
}): Promise<Inventario[]> {
  const condiciones: SQL[] = [];

  if (filtros?.productoId) {
    condiciones.push(eq(inventarios.productoId, filtros.productoId));
  }

  if (filtros?.sedeId) {
    condiciones.push(eq(inventarios.sedeId, filtros.sedeId));
  }

  if (filtros?.bajoStock) {
    condiciones.push(lte(inventarios.cantidad, inventarios.stockMinimo));
  }

  const consulta = db.select().from(inventarios);
  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones));
  }

  return consulta;
}

async function buscarInvId(id: string): Promise<Inventario | null> {
  const [inventario] = await db
    .select()
    .from(inventarios)
    .where(eq(inventarios.id, id))
    .limit(1);

  return inventario ?? null;
}

async function crearInv(datos: NuevoInv): Promise<Inventario> {
  const [creado] = await db.insert(inventarios).values(datos).returning();
  return creado;
}

async function actInv(id: string, datos: ActInv): Promise<Inventario | null> {
  const [actualizado] = await db
    .update(inventarios)
    .set(datos)
    .where(eq(inventarios.id, id))
    .returning();

  return actualizado ?? null;
}

async function elimInv(id: string): Promise<Inventario | null> {
  const [eliminado] = await db
    .delete(inventarios)
    .where(eq(inventarios.id, id))
    .returning();

  return eliminado ?? null;
}

export {
  listarInvs,
  buscarInvId,
  crearInv,
  actInv,
  elimInv,
};
