import * as catRepo from "@/repositories/categoria.repository";
import type { ActCat, Categoria, NuevaCat } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";
import { generarSlug } from "@/utils/slug";

async function obtenerCats(soloActivas = false): Promise<Categoria[]> {
  return catRepo.listarCats(soloActivas);
}

async function obtenerCatId(id: string): Promise<Categoria> {
  const categoria = await catRepo.buscarCatId(id);
  if (!categoria) {
    throw new ErrorApi(404, "Categoría no encontrada");
  }

  return categoria;
}

async function obtenerCatSlug(slug: string): Promise<Categoria> {
  const categoria = await catRepo.buscarCatSlug(slug);
  if (!categoria) {
    throw new ErrorApi(404, "Categoría no encontrada");
  }

  return categoria;
}

async function crearCat(datos: NuevaCat): Promise<Categoria> {
  const slug = datos.slug ?? generarSlug(datos.nombre);
  return catRepo.crearCat({ ...datos, slug });
}

async function actCat(id: string, datos: ActCat): Promise<Categoria> {
  const actualizada = await catRepo.actCat(id, datos);
  if (!actualizada) {
    throw new ErrorApi(404, "Categoría no encontrada");
  }

  return actualizada;
}

async function elimCat(id: string): Promise<Categoria> {
  const eliminada = await catRepo.elimCat(id);
  if (!eliminada) {
    throw new ErrorApi(404, "Categoría no encontrada");
  }

  return eliminada;
}

export {
  obtenerCats,
  obtenerCatId,
  obtenerCatSlug,
  crearCat,
  actCat,
  elimCat,
};
