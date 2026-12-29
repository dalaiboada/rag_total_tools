import { and, asc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { subcategorias } from "@/db/schemas";
import type { ActSubcat, NuevaSubcat, Subcategoria } from "@/db/schemas";

async function listarSubcats(filtros?: {
  soloActivas?: boolean;
  categoriaId?: string;
}): Promise<Subcategoria[]> {
  const condiciones: SQL[] = [];

  if (filtros?.soloActivas) {
    condiciones.push(eq(subcategorias.activa, true));
  }

  if (filtros?.categoriaId) {
    condiciones.push(eq(subcategorias.categoriaId, filtros.categoriaId));
  }

  const consulta = db.select().from(subcategorias);
  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones)).orderBy(asc(subcategorias.nombre));
  }

  return consulta.orderBy(asc(subcategorias.nombre));
}

async function buscarSubcatId(id: string): Promise<Subcategoria | null> {
  const [subcategoria] = await db
    .select()
    .from(subcategorias)
    .where(eq(subcategorias.id, id))
    .limit(1);

  return subcategoria ?? null;
}

async function buscarSubcatSlug(slug: string): Promise<Subcategoria | null> {
  const [subcategoria] = await db
    .select()
    .from(subcategorias)
    .where(eq(subcategorias.slug, slug))
    .limit(1);

  return subcategoria ?? null;
}

async function crearSubcat(
  datos: NuevaSubcat & { slug: string },
): Promise<Subcategoria> {
  const [creada] = await db.insert(subcategorias).values(datos).returning();
  return creada;
}

async function actSubcat(
  id: string,
  datos: ActSubcat,
): Promise<Subcategoria | null> {
  const [actualizada] = await db
    .update(subcategorias)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(subcategorias.id, id))
    .returning();

  return actualizada ?? null;
}

async function elimSubcat(id: string): Promise<Subcategoria | null> {
  const [eliminada] = await db
    .delete(subcategorias)
    .where(eq(subcategorias.id, id))
    .returning();

  return eliminada ?? null;
}

export {
  listarSubcats,
  buscarSubcatId,
  buscarSubcatSlug,
  crearSubcat,
  actSubcat,
  elimSubcat,
};
