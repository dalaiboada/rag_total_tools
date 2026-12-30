import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categorias, inventarios, productos, subcategorias } from "@/db/schemas";
import type { ActProd, NuevoProd, Producto, ProductoPublico } from "@/db/schemas";

type ProdBusq = ProductoPublico & {
  stockTotal: number;
  similitud: number;
};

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

/**
 * Busca productos activos combinando similitud semántica (65 %) y búsqueda léxica en español (35 %),
 * incluyendo el stock total disponible entre todas las sedes.
 */
async function buscarProdsRag(
  consulta: string,
  vector: number[],
  limite = 12,
): Promise<ProdBusq[]> {
  const vectorTxt = `[${vector.join(",")}]`;
  const similitud = sql<number>`(
    0.65 * COALESCE(1 - (${productos.embedding} <=> ${vectorTxt}::vector), 0) +
    0.35 * ts_rank(${productos.searchVector}, plainto_tsquery('spanish', ${consulta}))
  )::double precision`;

  const stockTotal = sql<number>`COALESCE((
    SELECT SUM(${inventarios.cantidad})::int
    FROM ${inventarios}
    WHERE ${inventarios.productoId} = ${productos.id}
  ), 0)`;

  return db
    .select({
      ...camposProdPub(),
      stockTotal,
      similitud,
    })
    .from(productos)
    .innerJoin(subcategorias, eq(productos.subcategoriaId, subcategorias.id))
    .innerJoin(categorias, eq(subcategorias.categoriaId, categorias.id))
    .where(eq(productos.activo, true))
    .orderBy(desc(similitud))
    .limit(limite);
}

// --- Internos ---

function camposProdPub() {
  return {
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
  };
}

function consultarProdPub() {
  return db
    .select(camposProdPub())
    .from(productos)
    .innerJoin(subcategorias, eq(productos.subcategoriaId, subcategorias.id))
    .innerJoin(categorias, eq(subcategorias.categoriaId, categorias.id));
}

export {
  listarProds,
  listarMasVendidos,
  buscarProdId,
  buscarProdSku,
  buscarProdsRag,
  crearProd,
  actProd,
  elimProd,
};
export type { ProdBusq };
