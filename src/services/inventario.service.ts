import * as invRepo from "@/repositories/inventario.repository";
import type { ActInv, Inventario, NuevoInv } from "@/db/schemas";
import { ErrorApi } from "@/utils/error-api";

async function obtenerInvs(filtros?: {
  productoId?: string;
  sedeId?: string;
  bajoStock?: boolean;
}): Promise<Inventario[]> {
  return invRepo.listarInvs(filtros);
}

async function obtenerInvId(id: string): Promise<Inventario> {
  const inventario = await invRepo.buscarInvId(id);
  if (!inventario) {
    throw new ErrorApi(404, "Registro de inventario no encontrado");
  }

  return inventario;
}

async function crearInv(datos: NuevoInv): Promise<Inventario> {
  return invRepo.crearInv(datos);
}

async function actInv(id: string, datos: ActInv): Promise<Inventario> {
  const actualizado = await invRepo.actInv(id, datos);
  if (!actualizado) {
    throw new ErrorApi(404, "Registro de inventario no encontrado");
  }

  return actualizado;
}

async function elimInv(id: string): Promise<Inventario> {
  const eliminado = await invRepo.elimInv(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Registro de inventario no encontrado");
  }

  return eliminado;
}

export {
  obtenerInvs,
  obtenerInvId,
  crearInv,
  actInv,
  elimInv,
};
