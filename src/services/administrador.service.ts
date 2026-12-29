import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "@/config";
import * as adminRepo from "@/repositories/administrador.repository";
import { ErrorApi } from "@/utils/error-api";

import type { SignOptions } from "jsonwebtoken";
import type {
  ActAdmin,
  ActPerfilAdm,
  AdminPub,
  ClaveAdmin,
  LoginAdmin,
  NuevoAdmin,
} from "@/db/schemas";

const RONDAS_BCRYPT = 10;

async function obtenerAdmins(soloActivos = false): Promise<AdminPub[]> {
  return adminRepo.listarAdmins(soloActivos);
}

async function obtenerAdminId(id: string): Promise<AdminPub> {
  const admin = await adminRepo.buscarAdminId(id);
  if (!admin) {
    throw new ErrorApi(404, "Administrador no encontrado");
  }

  return admin;
}

async function crearAdmin(datos: NuevoAdmin): Promise<AdminPub> {
  const { password, ...resto } = datos;
  const passwordHash = await bcrypt.hash(password, RONDAS_BCRYPT);

  return adminRepo.crearAdmin({
    ...resto,
    passwordHash,
  });
}

async function autenticarAdmin(
  datos: LoginAdmin,
): Promise<{ administrador: AdminPub; token: string }> {
  const admin = await adminRepo.buscarAuthAdmEmail(datos.correo);
  if (!admin) {
    throw new ErrorApi(401, "Credenciales inválidas");
  }

  const passwordValida = await bcrypt.compare(datos.password, admin.passwordHash);
  if (!passwordValida) {
    throw new ErrorApi(401, "Credenciales inválidas");
  }

  if (!admin.activo) {
    throw new ErrorApi(403, "La cuenta de administrador está desactivada");
  }

  const opcionesJwt: SignOptions = {
    expiresIn: config.jwtExpiraEn as SignOptions["expiresIn"],
  };
  const token = jwt.sign(
    { id: admin.id, correo: admin.correo, rol: "admin" },
    config.jwtSecret,
    opcionesJwt,
  );

  const { passwordHash: _passwordHash, ...administrador } = admin;
  return { administrador, token };
}

async function actAdmin(id: string, datos: ActAdmin | ActPerfilAdm): Promise<AdminPub> {
  const actualizado = await adminRepo.actAdmin(id, datos);
  if (!actualizado) {
    throw new ErrorApi(404, "Administrador no encontrado");
  }

  return actualizado;
}

async function cambiarClaveAdm(id: string, datos: ClaveAdmin): Promise<void> {
  const admin = await adminRepo.buscarAuthAdmId(id);
  if (!admin) {
    throw new ErrorApi(404, "Administrador no encontrado");
  }

  const passwordValida = await bcrypt.compare(datos.passwordActual, admin.passwordHash);
  if (!passwordValida) {
    throw new ErrorApi(401, "La contraseña actual es incorrecta");
  }

  if (datos.passwordActual === datos.passwordNueva) {
    throw new ErrorApi(400, "La nueva contraseña debe ser diferente a la actual");
  }

  const nuevoHash = await bcrypt.hash(datos.passwordNueva, RONDAS_BCRYPT);
  await adminRepo.cambiarHashAdm(id, nuevoHash);
}

async function elimAdmin(id: string, adminActualId: string): Promise<AdminPub> {
  if (id === adminActualId) {
    throw new ErrorApi(400, "No puedes eliminar tu propia cuenta");
  }

  const eliminado = await adminRepo.elimAdmin(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Administrador no encontrado");
  }

  return eliminado;
}

export {
  obtenerAdmins,
  obtenerAdminId,
  crearAdmin,
  autenticarAdmin,
  actAdmin,
  cambiarClaveAdm,
  elimAdmin,
};
