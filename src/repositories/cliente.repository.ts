import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clientes } from "@/db/schemas";

import type { SQL } from "drizzle-orm";
import type { ActCli, ActPerfilCli, Cliente, CliPub, NuevoCli } from "@/db/schemas";

type FiltrosCli = {
  activos?: boolean;
  botHabilitado?: boolean;
  cuentaActiva?: boolean;
};

type DatosCrearCliDb = Partial<NuevoCli> & {
  whatsappId: string;
  passwordHash?: string;
  ultimoAcceso?: Date;
};

type DatosActivarCliDb = {
  nombreCompleto: string;
  passwordHash: string;
  cuentaActiva: boolean;
  ultimoAcceso: Date;
  email?: string;
  tipoDocumento?: string;
  numeroDocumento?: string;
  direccionEnvio?: string;
  empresaEnvio?: string;
};

async function listarClis(filtros: FiltrosCli = {}): Promise<CliPub[]> {
  const condiciones: SQL[] = [];

  if (filtros.activos !== undefined) {
    condiciones.push(eq(clientes.activo, filtros.activos));
  }
  if (filtros.botHabilitado !== undefined) {
    condiciones.push(eq(clientes.botHabilitado, filtros.botHabilitado));
  }
  if (filtros.cuentaActiva !== undefined) {
    condiciones.push(eq(clientes.cuentaActiva, filtros.cuentaActiva));
  }

  const consulta = db.select(COLUMNAS_PUBLICAS).from(clientes);
  if (condiciones.length > 0) {
    return consulta.where(and(...condiciones)).orderBy(asc(clientes.createdAt));
  }

  return consulta.orderBy(asc(clientes.createdAt));
}

async function buscarCliId(id: string): Promise<CliPub | null> {
  const [cliente] = await db
    .select(COLUMNAS_PUBLICAS)
    .from(clientes)
    .where(eq(clientes.id, id))
    .limit(1);

  return cliente ?? null;
}

async function buscarCliWaId(whatsappId: string): Promise<CliPub | null> {
  const [cliente] = await db
    .select(COLUMNAS_PUBLICAS)
    .from(clientes)
    .where(eq(clientes.whatsappId, whatsappId))
    .limit(1);

  return cliente ?? null;
}

async function buscarAuthCliId(id: string): Promise<Cliente | null> {
  const [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.id, id))
    .limit(1);

  return cliente ?? null;
}

async function buscarAuthCliTel(telefono: string): Promise<Cliente | null> {
  const [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.telefono, telefono))
    .limit(1);

  return cliente ?? null;
}

async function crearCli(datos: DatosCrearCliDb): Promise<CliPub> {
  const [creado] = await db
    .insert(clientes)
    .values(datos)
    .returning(COLUMNAS_PUBLICAS);

  return creado;
}

async function actCli(
  id: string,
  datos: ActCli | ActPerfilCli | DatosActivarCliDb,
): Promise<CliPub | null> {
  const [actualizado] = await db
    .update(clientes)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(clientes.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return actualizado ?? null;
}

async function cambiarHashCli(
  id: string,
  passwordHash: string,
): Promise<CliPub | null> {
  const [actualizado] = await db
    .update(clientes)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(clientes.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return actualizado ?? null;
}

async function marcarAccesoCli(id: string): Promise<void> {
  await db
    .update(clientes)
    .set({ ultimoAcceso: new Date(), updatedAt: new Date() })
    .where(eq(clientes.id, id));
}

async function elimCli(id: string): Promise<CliPub | null> {
  const [eliminado] = await db
    .delete(clientes)
    .where(eq(clientes.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return eliminado ?? null;
}

// --- Internos ---

const COLUMNAS_PUBLICAS = {
  id: clientes.id,
  whatsappId: clientes.whatsappId,
  tipoDocumento: clientes.tipoDocumento,
  numeroDocumento: clientes.numeroDocumento,
  nombreCompleto: clientes.nombreCompleto,
  email: clientes.email,
  telefono: clientes.telefono,
  cuentaActiva: clientes.cuentaActiva,
  direccionEnvio: clientes.direccionEnvio,
  empresaEnvio: clientes.empresaEnvio,
  latitud: clientes.latitud,
  longitud: clientes.longitud,
  botHabilitado: clientes.botHabilitado,
  activo: clientes.activo,
  ultimoAcceso: clientes.ultimoAcceso,
  createdAt: clientes.createdAt,
  updatedAt: clientes.updatedAt,
};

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
};
export type { FiltrosCli };
