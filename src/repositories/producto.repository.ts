import { and, asc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { productos } from "@/db/schemas";
import type { ActProd, NuevoProd, Producto } from "@/db/schemas";

async function listarProds(filtros?: {
  soloActivos?: boolean;
  subcategoriaId?: string;
}): Promise<Producto[]> {
  const condiciones: SQL[] = [];

  if (filtros?.soloActivos) {
    condiciones.push(eq(productos.activo, true));
  }

  if (filtros?.subcategoriaId) {
    condiciones.push(eq(productos.subcategoriaId, filtros.subcategoriaId));
  }

  const consulta = db.select().from(productos);
  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones)).orderBy(asc(productos.nombre));
  }

  return consulta.orderBy(asc(productos.nombre));
}

async function buscarProdId(id: string): Promise<Producto | null> {
  const [producto] = await db
    .select()
    .from(productos)
    .where(eq(productos.id, id))
    .limit(1);

  return producto ?? null;
}

async function buscarProdSku(sku: string): Promise<Producto | null> {
  const [producto] = await db
    .select()
    .from(productos)
    .where(eq(productos.sku, sku))
    .limit(1);

  return producto ?? null;
}

async function crearProd(
  datos: NuevoProd & { embedding?: number[] },
): Promise<Producto> {
  const [creado] = await db.insert(productos).values(datos).returning();
  return creado;
}

async function actProd(
  id: string,
  datos: ActProd & { embedding?: number[] },
): Promise<Producto | null> {
  const [actualizado] = await db
    .update(productos)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(productos.id, id))
    .returning();

  return actualizado ?? null;
}

async function elimProd(id: string): Promise<Producto | null> {
  const [eliminado] = await db
    .delete(productos)
    .where(eq(productos.id, id))
    .returning();

  return eliminado ?? null;
}

export {
  listarProds,
  buscarProdId,
  buscarProdSku,
  crearProd,
  actProd,
  elimProd,
};
