import { Request, Response } from "express";
import { config } from "@/config";
import { ErrorApi } from "@/utils/error-api";

import {
  actCliSchema,
  actPerfilCliSchema,
  claveCliSchema,
  crearCliSchema,
  idCliSchema,
  loginCliSchema,
  regCliSchema,
} from "@/db/schemas";

import {
  actCli,
  autenticarCli,
  cambiarClaveCli,
  crearCli,
  elimCli,
  obtenerCliId,
  obtenerClis,
  registrarCli,
} from "@/services";

import type { CliPub } from "@/db/schemas";

async function registro(req: Request, res: Response): Promise<void> {
  const datos = regCliSchema.parse(req.body);
  const { cliente, token } = await registrarCli(datos);

  fijarCookie(res, token);
  res.status(201).json({ cliente, token });
}

async function login(req: Request, res: Response): Promise<void> {
  const datos = loginCliSchema.parse(req.body);
  const { cliente, token } = await autenticarCli(datos);

  fijarCookie(res, token);
  res.json({ cliente, token });
}

async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie(config.cookie.nombre, config.cookie.opciones);
  res.json({ mensaje: "Sesión cerrada correctamente" });
}

async function obtenerPerfil(req: Request, res: Response): Promise<void> {
  const cliente = obtenerCliReq(req);
  const perfil = await obtenerCliId(cliente.id);
  res.json(perfil);
}

async function actualizarPerfil(req: Request, res: Response): Promise<void> {
  const cliente = obtenerCliReq(req);
  const datos = actPerfilCliSchema.parse(req.body);
  const actualizado = await actCli(cliente.id, datos);
  res.json(actualizado);
}

async function cambiarPassword(req: Request, res: Response): Promise<void> {
  const cliente = obtenerCliReq(req);
  const datos = claveCliSchema.parse(req.body);
  await cambiarClaveCli(cliente.id, datos);
  res.json({ mensaje: "Contraseña actualizada correctamente" });
}

async function listar(req: Request, res: Response): Promise<void> {
  const lista = await obtenerClis({
    activos: leerFiltroBool(req.query.activos),
    botHabilitado: leerFiltroBool(req.query.botHabilitado),
    cuentaActiva: leerFiltroBool(req.query.cuentaActiva),
  });

  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idCliSchema.parse(req.params);
  const cliente = await obtenerCliId(id);
  res.json(cliente);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearCliSchema.parse(req.body);
  const creado = await crearCli(datos);
  res.status(201).json(creado);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idCliSchema.parse(req.params);
  const datos = actCliSchema.parse(req.body);
  const actualizado = await actCli(id, datos);
  res.json(actualizado);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const { id } = idCliSchema.parse(req.params);
  const eliminado = await elimCli(id);
  res.json(eliminado);
}

// --- Internos ---

function obtenerCliReq(req: Request): CliPub {
  if (!req.cliente) {
    throw new ErrorApi(401, "No autenticado");
  }

  return req.cliente;
}

function fijarCookie(res: Response, token: string): void {
  res.cookie(config.cookie.nombre, token, {
    ...config.cookie.opciones,
    maxAge: config.cookie.maxAgeMs,
  });
}

function leerFiltroBool(valor: unknown): boolean | undefined {
  if (valor === "true") {
    return true;
  }
  if (valor === "false") {
    return false;
  }

  return undefined;
}

export {
  registro,
  login,
  logout,
  obtenerPerfil,
  actualizarPerfil,
  cambiarPassword,
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
};
