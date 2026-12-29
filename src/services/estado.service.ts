import * as estadoRepo from "@/repositories/estado.repository";
import type { ActEstado, Estado, NuevoEstado } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";

async function obtenerEstados(): Promise<Estado[]> {
  return estadoRepo.listarEstados();
}

async function obtenerEstadoId(id: string): Promise<Estado> {
  const estado = await estadoRepo.buscarEstadoId(id);
  if (!estado) {
    throw new ErrorApi(404, "Estado no encontrado");
  }

  return estado;
}

async function crearEstado(datos: NuevoEstado): Promise<Estado> {
  return estadoRepo.crearEstado(datos);
}

async function actEstado(id: string, datos: ActEstado): Promise<Estado> {
  const actualizado = await estadoRepo.actEstado(id, datos);
  if (!actualizado) {
    throw new ErrorApi(404, "Estado no encontrado");
  }

  return actualizado;
}

async function elimEstado(id: string): Promise<Estado> {
  const eliminado = await estadoRepo.elimEstado(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Estado no encontrado");
  }

  return eliminado;
}

export {
  obtenerEstados,
  obtenerEstadoId,
  crearEstado,
  actEstado,
  elimEstado,
};
