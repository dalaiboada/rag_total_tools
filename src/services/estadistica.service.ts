import * as estadisticaRepo from "@/repositories/estadistica.repository";
import type { Estadisticas } from "@/repositories/estadistica.repository";

async function obtenerResumen(): Promise<Estadisticas> {
  return estadisticaRepo.contarTotales();
}

export { obtenerResumen };
