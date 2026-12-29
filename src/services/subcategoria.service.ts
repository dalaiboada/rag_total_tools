import * as subcatRepo from "@/repositories/subcategoria.repository";
import type { ActSubcat, NuevaSubcat, Subcategoria } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";
import { generarSlug } from "@/utils/slug";

async function obtenerSubcats(filtros?: {
  soloActivas?: boolean;
  categoriaId?: string;
}): Promise<Subcategoria[]> {
  return subcatRepo.listarSubcats(filtros);
}

async function obtenerSubcatId(id: string): Promise<Subcategoria> {
  const subcategoria = await subcatRepo.buscarSubcatId(id);
  if (!subcategoria) {
    throw new ErrorApi(404, "Subcategoría no encontrada");
  }

  return subcategoria;
}

async function obtenerSubcatSlug(slug: string): Promise<Subcategoria> {
  const subcategoria = await subcatRepo.buscarSubcatSlug(slug);
  if (!subcategoria) {
    throw new ErrorApi(404, "Subcategoría no encontrada");
  }

  return subcategoria;
}

async function crearSubcat(datos: NuevaSubcat): Promise<Subcategoria> {
  const slug = datos.slug ?? generarSlug(datos.nombre);
  return subcatRepo.crearSubcat({ ...datos, slug });
}

async function actSubcat(id: string, datos: ActSubcat): Promise<Subcategoria> {
  const actualizada = await subcatRepo.actSubcat(id, datos);
  if (!actualizada) {
    throw new ErrorApi(404, "Subcategoría no encontrada");
  }

  return actualizada;
}

async function elimSubcat(id: string): Promise<Subcategoria> {
  const eliminada = await subcatRepo.elimSubcat(id);
  if (!eliminada) {
    throw new ErrorApi(404, "Subcategoría no encontrada");
  }

  return eliminada;
}

export {
  obtenerSubcats,
  obtenerSubcatId,
  obtenerSubcatSlug,
  crearSubcat,
  actSubcat,
  elimSubcat,
};
