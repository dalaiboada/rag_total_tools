import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { administradores } from "@/db/schemas";

import type { ActAdmin, ActPerfilAdm, Admin, AdminPub } from "@/db/schemas";

type DatosCrearAdmDb = {
  nombre: string;
  apellido: string;
  correo: string;
  passwordHash: string;
  activo?: boolean;
};

async function listarAdmins(soloActivos = false): Promise<AdminPub[]> {
  if (soloActivos) {
    return db
      .select(COLUMNAS_PUBLICAS)
      .from(administradores)
      .where(eq(administradores.activo, true))
      .orderBy(asc(administradores.nombre), asc(administradores.apellido));
  }

  return db
    .select(COLUMNAS_PUBLICAS)
    .from(administradores)
    .orderBy(asc(administradores.nombre), asc(administradores.apellido));
}

async function buscarAdminId(id: string): Promise<AdminPub | null> {
  const [admin] = await db
    .select(COLUMNAS_PUBLICAS)
    .from(administradores)
    .where(eq(administradores.id, id))
    .limit(1);

  return admin ?? null;
}

async function buscarAuthAdmId(id: string): Promise<Admin | null> {
  const [admin] = await db
    .select()
    .from(administradores)
    .where(eq(administradores.id, id))
    .limit(1);

  return admin ?? null;
}

async function buscarAuthAdmEmail(correo: string): Promise<Admin | null> {
  const [admin] = await db
    .select()
    .from(administradores)
    .where(eq(administradores.correo, correo))
    .limit(1);

  return admin ?? null;
}

async function crearAdmin(datos: DatosCrearAdmDb): Promise<AdminPub> {
  const [creado] = await db
    .insert(administradores)
    .values(datos)
    .returning(COLUMNAS_PUBLICAS);

  return creado;
}

async function actAdmin(
  id: string,
  datos: ActAdmin | ActPerfilAdm,
): Promise<AdminPub | null> {
  const [actualizado] = await db
    .update(administradores)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(administradores.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return actualizado ?? null;
}

async function cambiarHashAdm(
  id: string,
  passwordHash: string,
): Promise<AdminPub | null> {
  const [actualizado] = await db
    .update(administradores)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(administradores.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return actualizado ?? null;
}

async function elimAdmin(id: string): Promise<AdminPub | null> {
  const [eliminado] = await db
    .delete(administradores)
    .where(eq(administradores.id, id))
    .returning(COLUMNAS_PUBLICAS);

  return eliminado ?? null;
}

// --- Internos ---

const COLUMNAS_PUBLICAS = {
  id: administradores.id,
  nombre: administradores.nombre,
  apellido: administradores.apellido,
  correo: administradores.correo,
  activo: administradores.activo,
  createdAt: administradores.createdAt,
  updatedAt: administradores.updatedAt,
};

export {
  listarAdmins,
  buscarAdminId,
  buscarAuthAdmId,
  buscarAuthAdmEmail,
  crearAdmin,
  actAdmin,
  cambiarHashAdm,
  elimAdmin,
};
