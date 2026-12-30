export {
  obtenerCats,
  obtenerCatId,
  obtenerCatSlug,
  crearCat,
  actCat,
  elimCat,
} from "@/services/categoria.service";
export {
  obtenerSubcats,
  obtenerSubcatId,
  obtenerSubcatSlug,
  crearSubcat,
  actSubcat,
  elimSubcat,
} from "@/services/subcategoria.service";
export { obtenerResumen } from "@/services/estadistica.service";
export {
  obtenerProds,
  obtenerMasVendidos,
  obtenerProdId,
  obtenerProdSku,
  buscarProdsRag,
  crearProd,
  actProd,
  elimProd,
} from "@/services/producto.service";
export {
  obtenerChunks,
  obtenerChunkId,
  crearChunk,
  indexarManual,
  actChunk,
  elimChunk,
  elimChunksProd,
  buscarChunks,
} from "@/services/manual-chunk.service";
export {
  obtenerEstados,
  obtenerEstadoId,
  crearEstado,
  actEstado,
  elimEstado,
} from "@/services/estado.service";
export {
  obtenerCiudades,
  obtenerCiudadId,
  crearCiudad,
  actCiudad,
  elimCiudad,
} from "@/services/ciudad.service";
export {
  obtenerSedes,
  obtenerSedeId,
  crearSede,
  actSede,
  elimSede,
} from "@/services/sede.service";
export {
  obtenerInvs,
  obtenerInvId,
  crearInv,
  actInv,
  elimInv,
} from "@/services/inventario.service";
export {
  obtenerAdmins,
  obtenerAdminId,
  crearAdmin,
  autenticarAdmin,
  actAdmin,
  cambiarClaveAdm,
  elimAdmin,
} from "@/services/administrador.service";
export {
  obtenerClis,
  obtenerCliId,
  crearCli,
  registrarCli,
  autenticarCli,
  actCli,
  cambiarClaveCli,
  elimCli,
} from "@/services/cliente.service";
export { obtenerDatosSalud, verificarIa } from "@/services/health.service";
export {
  vectorizarDoc,
  vectorizarDocs,
  vectorizarQuery,
} from "@/services/embeddings.service";
export { generarRespuesta } from "@/services/llm.service";
export {
  detenerMensajeria,
  enviarMensaje,
  iniciarMensajeria,
  obtenerEstadoCanal,
  registrarManejador,
} from "@/services/mensajeria.service";

export {
  iniciarAsistente,
  procesarMsg,
  obtenerConfig,
  guardarConfig,
  obtenerConvs,
  obtenerConvId,
  obtenerMsgsConv,
  cambiarEstadoConv,
  estadoAsistente,
  reiniciarCanal,
} from "@/services/asistente.service";
