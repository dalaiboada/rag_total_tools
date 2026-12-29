import * as sedeRepo from "@/repositories/sede.repository";
import type { ActSede, NuevaSede, Sede } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";

async function obtenerSedes(filtros?: {
  soloActivas?: boolean;
  ciudadId?: string;
}): Promise<Sede[]> {
  return sedeRepo.listarSedes(filtros);
}

async function obtenerSedeId(id: string): Promise<Sede> {
  const sede = await sedeRepo.buscarSedeId(id);
  if (!sede) {
    throw new ErrorApi(404, "Sede no encontrada");
  }

  return sede;
}

async function crearSede(datos: NuevaSede): Promise<Sede> {
  return sedeRepo.crearSede(datos);
}

async function actSede(id: string, datos: ActSede): Promise<Sede> {
  const actualizada = await sedeRepo.actSede(id, datos);
  if (!actualizada) {
    throw new ErrorApi(404, "Sede no encontrada");
  }

  return actualizada;
}

async function elimSede(id: string): Promise<Sede> {
  const eliminada = await sedeRepo.elimSede(id);
  if (!eliminada) {
    throw new ErrorApi(404, "Sede no encontrada");
  }

  return eliminada;
}

export {
  obtenerSedes,
  obtenerSedeId,
  crearSede,
  actSede,
  elimSede,
};
