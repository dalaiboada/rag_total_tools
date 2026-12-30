export {
  listarCats,
  buscarCatId,
  buscarCatSlug,
  crearCat,
  actCat,
  elimCat,
} from "@/repositories/categoria.repository";
export {
  listarSubcats,
  buscarSubcatId,
  buscarSubcatSlug,
  crearSubcat,
  actSubcat,
  elimSubcat,
} from "@/repositories/subcategoria.repository";
export { contarTotales } from "@/repositories/estadistica.repository";
export type { Estadisticas } from "@/repositories/estadistica.repository";
export {
  listarProds,
  listarMasVendidos,
  buscarProdId,
  buscarProdSku,
  buscarProdsRag,
  crearProd,
  actProd,
  elimProd,
} from "@/repositories/producto.repository";
export type { ProdBusq } from "@/repositories/producto.repository";
export {
  listarChunks,
  buscarChunkId,
  crearChunk,
  crearChunksLote,
  actChunk,
  elimChunk,
  elimChunksProd,
  buscarChunksRag,
} from "@/repositories/manual-chunk.repository";
export {
  listarEstados,
  buscarEstadoId,
  crearEstado,
  actEstado,
  elimEstado,
} from "@/repositories/estado.repository";
export {
  listarCiudades,
  buscarCiudadId,
  crearCiudad,
  actCiudad,
  elimCiudad,
} from "@/repositories/ciudad.repository";
export {
  listarSedes,
  buscarSedeId,
  crearSede,
  actSede,
  elimSede,
} from "@/repositories/sede.repository";
export {
  listarInvs,
  buscarInvId,
  crearInv,
  actInv,
  elimInv,
} from "@/repositories/inventario.repository";
export {
  listarAdmins,
  buscarAdminId,
  buscarAuthAdmId,
  buscarAuthAdmEmail,
  crearAdmin,
  actAdmin,
  cambiarHashAdm,
  elimAdmin,
} from "@/repositories/administrador.repository";
export {
  listarClis,
  buscarCliId,
  buscarCliWaId,
  buscarAuthCliId,
  buscarAuthCliTel,
  crearCli,
  actCli,
  cambiarHashCli,
  marcarAccesoCli,
  elimCli,
} from "@/repositories/cliente.repository";
export type { FiltrosCli } from "@/repositories/cliente.repository";

export {
  listarConvs,
  buscarConvId,
  buscarConvActiva,
  crearConv,
  actConv,
  elimConv,
} from "@/repositories/conversacion.repository";
export type { FiltrosConv } from "@/repositories/conversacion.repository";
export {
  listarMsgsConv,
  listarUltimosMsgs,
  crearMsgConv,
} from "@/repositories/mensaje-conversacion.repository";
export {
  buscarConfigAgente,
  crearConfigAgente,
  actConfigAgente,
} from "@/repositories/configuracion-agente.repository";
