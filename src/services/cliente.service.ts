import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "@/config";
import * as cliRepo from "@/repositories/cliente.repository";
import { ErrorApi } from "@/utils/error-api";

import type { SignOptions } from "jsonwebtoken";
import type {
  ActCli,
  ActPerfilCli,
  ClaveCli,
  CliPub,
  LoginCli,
  NuevoCli,
  RegCli,
} from "@/db/schemas";
import type { FiltrosCli } from "@/repositories";

const RONDAS_BCRYPT = 10;

async function obtenerClis(filtros: FiltrosCli = {}): Promise<CliPub[]> {
  return cliRepo.listarClis(filtros);
}

async function obtenerCliId(id: string): Promise<CliPub> {
  const cliente = await cliRepo.buscarCliId(id);
  if (!cliente) {
    throw new ErrorApi(404, "Cliente no encontrado");
  }

  return cliente;
}

async function crearCli(datos: NuevoCli): Promise<CliPub> {
  return cliRepo.crearCli(datos);
}

async function registrarCli(
  datos: RegCli,
): Promise<{ cliente: CliPub; token: string }> {
  const { password, ...resto } = datos;
  const passwordHash = await bcrypt.hash(password, RONDAS_BCRYPT);
  const existente = await cliRepo.buscarAuthCliTel(datos.telefono);

  if (existente) {
    if (existente.cuentaActiva) {
      throw new ErrorApi(409, "Ya existe una cuenta registrada con este teléfono");
    }

    const activado = await cliRepo.actCli(existente.id, {
      ...resto,
      passwordHash,
      cuentaActiva: true,
      ultimoAcceso: new Date(),
    });
    if (!activado) {
      throw new ErrorApi(404, "Cliente no encontrado");
    }

    return { cliente: activado, token: emitirTokenCli(activado.id) };
  }

  const creado = await cliRepo.crearCli({
    ...resto,
    whatsappId: datos.telefono,
    passwordHash,
    cuentaActiva: true,
    ultimoAcceso: new Date(),
  });

  return { cliente: creado, token: emitirTokenCli(creado.id) };
}

async function autenticarCli(
  datos: LoginCli,
): Promise<{ cliente: CliPub; token: string }> {
  const registro = await cliRepo.buscarAuthCliTel(datos.telefono);
  if (!registro || !registro.passwordHash || !registro.cuentaActiva) {
    throw new ErrorApi(401, "Credenciales inválidas");
  }

  const passwordValida = await bcrypt.compare(datos.password, registro.passwordHash);
  if (!passwordValida) {
    throw new ErrorApi(401, "Credenciales invalidas");
  }

  if (!registro.activo) {
    throw new ErrorApi(403, "La cuenta del cliente está desactivada");
  }

  await cliRepo.marcarAccesoCli(registro.id);

  const { passwordHash: _passwordHash, ...cliente } = registro;
  return { cliente, token: emitirTokenCli(cliente.id) };
}

async function actCli(id: string, datos: ActCli | ActPerfilCli): Promise<CliPub> {
  const actualizado = await cliRepo.actCli(id, datos);
  if (!actualizado) {
    throw new ErrorApi(404, "Cliente no encontrado");
  }

  return actualizado;
}

async function cambiarClaveCli(id: string, datos: ClaveCli): Promise<void> {
  const cliente = await cliRepo.buscarAuthCliId(id);
  if (!cliente || !cliente.passwordHash) {
    throw new ErrorApi(404, "Cliente no encontrado");
  }

  const passwordValida = await bcrypt.compare(datos.passwordActual, cliente.passwordHash);
  if (!passwordValida) {
    throw new ErrorApi(401, "La contraseña actual es incorrecta");
  }

  if (datos.passwordActual === datos.passwordNueva) {
    throw new ErrorApi(400, "La nueva contraseña debe ser diferente a la actual");
  }

  const nuevoHash = await bcrypt.hash(datos.passwordNueva, RONDAS_BCRYPT);
  await cliRepo.cambiarHashCli(id, nuevoHash);
}

async function elimCli(id: string): Promise<CliPub> {
  const eliminado = await cliRepo.elimCli(id);
  if (!eliminado) {
    throw new ErrorApi(404, "Cliente no encontrado");
  }

  return eliminado;
}

// --- Internos ---

function emitirTokenCli(id: string): string {
  const opcionesJwt: SignOptions = {
    expiresIn: config.jwtExpiraEn as SignOptions["expiresIn"],
  };

  return jwt.sign({ id, rol: "cliente" }, config.jwtSecret, opcionesJwt);
}

export {
  obtenerClis,
  obtenerCliId,
  crearCli,
  registrarCli,
  autenticarCli,
  actCli,
  cambiarClaveCli,
  elimCli,
};
