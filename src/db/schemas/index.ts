export {
  categorias,
  selCatSchema,
  crearCatSchema,
  actCatSchema,
  idCatSchema,
  slugCatSchema,
} from "@/db/schemas/categorias";
export type { Categoria, NuevaCat, ActCat } from "@/db/schemas/categorias";

export {
  subcategorias,
  selSubcatSchema,
  crearSubcatSchema,
  actSubcatSchema,
  idSubcatSchema,
  slugSubcatSchema,
} from "@/db/schemas/subcategorias";
export type { Subcategoria, NuevaSubcat, ActSubcat } from "@/db/schemas/subcategorias";

export {
  productos,
  especProdSchema,
  selProdSchema,
  crearProdSchema,
  actProdSchema,
  idProdSchema,
  skuProdSchema,
} from "@/db/schemas/productos";
export type {
  Producto,
  NuevoProd,
  ActProd,
  EspecProd,
  ProductoPublico,
} from "@/db/schemas/productos";

export {
  manualesChunks,
  selChunkSchema,
  crearChunkSchema,
  actChunkSchema,
  loteChunkSchema,
  buscarChunkSchema,
  idChunkSchema,
  prodChunkSchema,
} from "@/db/schemas/manuales-chunks";
export type {
  Chunk,
  NuevoChunk,
  ActChunk,
  LoteChunk,
  BuscarChunk,
  ChunkBusq,
} from "@/db/schemas/manuales-chunks";

export {
  estados,
  selEstadoSchema,
  crearEstadoSchema,
  actEstadoSchema,
  idEstadoSchema,
} from "@/db/schemas/estados";
export type { Estado, NuevoEstado, ActEstado } from "@/db/schemas/estados";

export {
  ciudades,
  selCiudadSchema,
  crearCiudadSchema,
  actCiudadSchema,
  idCiudadSchema,
} from "@/db/schemas/ciudades";
export type { Ciudad, NuevaCiudad, ActCiudad } from "@/db/schemas/ciudades";

export {
  sedes,
  selSedeSchema,
  crearSedeSchema,
  actSedeSchema,
  idSedeSchema,
} from "@/db/schemas/sedes";
export type { Sede, NuevaSede, ActSede } from "@/db/schemas/sedes";

export {
  inventarios,
  selInvSchema,
  crearInvSchema,
  actInvSchema,
  idInvSchema,
} from "@/db/schemas/inventarios";
export type { Inventario, NuevoInv, ActInv } from "@/db/schemas/inventarios";

export {
  administradores,
  selAdminSchema,
  pubAdminSchema,
  crearAdminSchema,
  actAdminSchema,
  actPerfilAdmSchema,
  loginAdminSchema,
  claveAdminSchema,
  idAdminSchema,
} from "@/db/schemas/administradores";
export type {
  Admin,
  AdminPub,
  NuevoAdmin,
  ActAdmin,
  ActPerfilAdm,
  LoginAdmin,
  ClaveAdmin,
} from "@/db/schemas/administradores";

export {
  clientes,
  selCliSchema,
  pubCliSchema,
  crearCliSchema,
  regCliSchema,
  loginCliSchema,
  claveCliSchema,
  actPerfilCliSchema,
  actCliSchema,
  idCliSchema,
} from "@/db/schemas/clientes";
export type {
  Cliente,
  CliPub,
  NuevoCli,
  RegCli,
  LoginCli,
  ClaveCli,
  ActPerfilCli,
  ActCli,
} from "@/db/schemas/clientes";

export {
  conversaciones,
  selConvSchema,
  crearConvSchema,
  actConvSchema,
  idConvSchema,
} from "@/db/schemas/conversaciones";
export type { Conversacion, NuevaConv, ActConv } from "@/db/schemas/conversaciones";

export {
  mensajesConv,
  selMsgConvSchema,
  crearMsgConvSchema,
  idMsgConvSchema,
} from "@/db/schemas/mensajes-conversacion";
export type { MensajeConv, NuevoMsgConv } from "@/db/schemas/mensajes-conversacion";

export {
  configAgente,
  selAgenteSchema,
  crearAgenteSchema,
  actAgenteSchema,
} from "@/db/schemas/configuracion-agente";
export type {
  ConfigAgente,
  NuevaConfigAgente,
  ActConfigAgente,
} from "@/db/schemas/configuracion-agente";
