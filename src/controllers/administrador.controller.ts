import { Request, Response } from "express";
import { config } from "@/config";
import { ErrorApi } from "@/utils/error-api";

import {
  actAdminSchema,
  actPerfilAdmSchema,
  claveAdminSchema,
  crearAdminSchema,
  idAdminSchema,
  loginAdminSchema,
} from "@/db/schemas";

import {
  actAdmin,
  autenticarAdmin,
  cambiarClaveAdm,
  crearAdmin,
  elimAdmin,
  obtenerAdminId,
  obtenerAdmins,
} from "@/services";

import type { AdminPub } from "@/db/schemas";

async function login(req: Request, res: Response): Promise<void> {
  const datos = loginAdminSchema.parse(req.body);
  const { administrador, token } = await autenticarAdmin(datos);

  res.cookie(config.cookie.nombre, token, {
    ...config.cookie.opciones,
    maxAge: config.cookie.maxAgeMs,
  });

  res.json({ administrador, token });
}

async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie(config.cookie.nombre, config.cookie.opciones);
  res.json({ mensaje: "Sesión cerrada correctamente" });
}

async function obtenerPerfil(req: Request, res: Response): Promise<void> {
  const admin = obtenerAdminReq(req);
  const perfil = await obtenerAdminId(admin.id);
  res.json(perfil);
}

async function actualizarPerfil(req: Request, res: Response): Promise<void> {
  const admin = obtenerAdminReq(req);
  const datos = actPerfilAdmSchema.parse(req.body);
  const actualizado = await actAdmin(admin.id, datos);
  res.json(actualizado);
}

async function cambiarPassword(req: Request, res: Response): Promise<void> {
  const admin = obtenerAdminReq(req);
  const datos = claveAdminSchema.parse(req.body);
  await cambiarClaveAdm(admin.id, datos);
  res.json({ mensaje: "Contraseña actualizada correctamente" });
}

async function listar(req: Request, res: Response): Promise<void> {
  const soloActivos = req.query.activos === "true";
  const lista = await obtenerAdmins(soloActivos);
  res.json(lista);
}

async function obtenerPorId(req: Request, res: Response): Promise<void> {
  const { id } = idAdminSchema.parse(req.params);
  const admin = await obtenerAdminId(id);
  res.json(admin);
}

async function crear(req: Request, res: Response): Promise<void> {
  const datos = crearAdminSchema.parse(req.body);
  const creado = await crearAdmin(datos);
  res.status(201).json(creado);
}

async function actualizar(req: Request, res: Response): Promise<void> {
  const { id } = idAdminSchema.parse(req.params);
  const datos = actAdminSchema.parse(req.body);
  const actualizado = await actAdmin(id, datos);
  res.json(actualizado);
}

async function eliminar(req: Request, res: Response): Promise<void> {
  const admin = obtenerAdminReq(req);
  const { id } = idAdminSchema.parse(req.params);
  const eliminado = await elimAdmin(id, admin.id);
  res.json(eliminado);
}

// --- Internos ---

function obtenerAdminReq(req: Request): AdminPub {
  if (!req.administrador) {
    throw new ErrorApi(401, "No autenticado");
  }

  return req.administrador;
}

export {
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
