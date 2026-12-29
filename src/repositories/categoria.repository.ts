import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias } from "@/db/schemas";

import type { ActCat, Categoria, NuevaCat } from "@/db/schemas";

async function listarCats(soloActivas = false): Promise<Categoria[]> {
  if (soloActivas) {
    return db
      .select()
      .from(categorias)
      .where(eq(categorias.activa, true))
      .orderBy(asc(categorias.nombre));
  }

  return db.select().from(categorias).orderBy(asc(categorias.nombre));
}

async function buscarCatId(id: string): Promise<Categoria | null> {
  const [categoria] = await db
    .select()
    .from(categorias)
    .where(eq(categorias.id, id))
    .limit(1);

  return categoria ?? null;
}

async function buscarCatSlug(slug: string): Promise<Categoria | null> {
  const [categoria] = await db
    .select()
    .from(categorias)
    .where(eq(categorias.slug, slug))
    .limit(1);

  return categoria ?? null;
}

async function crearCat(datos: NuevaCat & { slug: string }): Promise<Categoria> {
  const [creada] = await db.insert(categorias).values(datos).returning();
  return creada;
}

async function actCat(id: string, datos: ActCat): Promise<Categoria | null> {
  const [actualizada] = await db
    .update(categorias)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(categorias.id, id))
    .returning();

  return actualizada ?? null;
}

async function elimCat(id: string): Promise<Categoria | null> {
  const [eliminada] = await db
    .delete(categorias)
    .where(eq(categorias.id, id))
    .returning();

  return eliminada ?? null;
}

export {
  listarCats,
  buscarCatId,
  buscarCatSlug,
  crearCat,
  actCat,
  elimCat,
};
