import * as ciudadRepo from "@/repositories/ciudad.repository";
import type { ActCiudad, Ciudad, NuevaCiudad } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";

async function obtenerCiudades(estadoId?: string): Promise<Ciudad[]> {
  return ciudadRepo.listarCiudades(estadoId);
}

async function obtenerCiudadId(id: string): Promise<Ciudad> {
  const ciudad = await ciudadRepo.buscarCiudadId(id);
  if (!ciudad) {
    throw new ErrorApi(404, "Ciudad no encontrada");
  }

  return ciudad;
}

async function crearCiudad(datos: NuevaCiudad): Promise<Ciudad> {
  return ciudadRepo.crearCiudad(datos);
}

async function actCiudad(id: string, datos: ActCiudad): Promise<Ciudad> {
  const actualizada = await ciudadRepo.actCiudad(id, datos);
  if (!actualizada) {
    throw new ErrorApi(404, "Ciudad no encontrada");
  }

  return actualizada;
}

async function elimCiudad(id: string): Promise<Ciudad> {
  const eliminada = await ciudadRepo.elimCiudad(id);
  if (!eliminada) {
    throw new ErrorApi(404, "Ciudad no encontrada");
  }

  return eliminada;
}

export {
  obtenerCiudades,
  obtenerCiudadId,
  crearCiudad,
  actCiudad,
  elimCiudad,
};
