import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categorias, productos, subcategorias } from "@/db/schemas";
import type { ActProd, NuevoProd, Producto, ProductoPublico } from "@/db/schemas";

async function listarProds(filtros?: {
  soloActivos?: boolean;
  subcategoriaId?: string;
}): Promise<ProductoPublico[]> {
  const condiciones: SQL[] = [];

  if (filtros?.soloActivos) {
    condiciones.push(eq(productos.activo, true));
  }

  if (filtros?.subcategoriaId) {
    condiciones.push(eq(productos.subcategoriaId, filtros.subcategoriaId));
  }

  const consulta = consultarProdPub();

  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones)).orderBy(asc(productos.nombre));
  }

  return consulta.orderBy(asc(productos.nombre));
}

async function listarMasVendidos(limite = 10): Promise<ProductoPublico[]> {
  return consultarProdPub()
    .where(eq(productos.activo, true))
    .orderBy(desc(productos.vendidos), asc(productos.nombre))
    .limit(limite);
}

async function buscarProdId(id: string): Promise<ProductoPublico | null> {
  const [producto] = await consultarProdPub().where(eq(productos.id, id)).limit(1);

  return producto ?? null;
}

async function buscarProdSku(sku: string): Promise<ProductoPublico | null> {
  const [producto] = await consultarProdPub().where(eq(productos.sku, sku)).limit(1);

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

// --- Internos ---

function consultarProdPub() {
  return db
    .select({
      sku: productos.sku,
      nombre: productos.nombre,
      descripcion: productos.descripcion,
      precio: productos.precio,
      activo: productos.activo,
      anchoCm: productos.anchoCm,
      largoCm: productos.largoCm,
      altoCm: productos.altoCm,
      pesoKg: productos.pesoKg,
      imagenes: productos.imagenes,
      caracteristicas: productos.caracteristicas,
      especificaciones: productos.especificaciones,
      incluye: productos.incluye,
      manualUrl: productos.manualUrl,
      vendidos: productos.vendidos,
      categoria: categorias.nombre,
      subcategoria: subcategorias.nombre,
    })
    .from(productos)
    .innerJoin(subcategorias, eq(productos.subcategoriaId, subcategorias.id))
    .innerJoin(categorias, eq(subcategorias.categoriaId, categorias.id));
}

export {
  listarProds,
  listarMasVendidos,
  buscarProdId,
  buscarProdSku,
  crearProd,
  actProd,
  elimProd,
};
