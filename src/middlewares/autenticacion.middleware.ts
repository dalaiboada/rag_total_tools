import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "@/config";
import { buscarAdminId, buscarCliId } from "@/repositories";
import { ErrorApi } from "@/utils/error-api";

import type { AdminPub, CliPub } from "@/db/schemas";

declare global {
  namespace Express {
    interface Request {
      administrador?: AdminPub;
      cliente?: CliPub;
    }
  }
}

/**
 * Verifica el token JWT del administrador desde cookie o cabecera Authorization.
 *
 * @param req - Petición HTTP entrante.
 * @param _res - Respuesta HTTP.
 * @param next - Función siguiente de Express.
 */
async function autenticarAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const payload = verificarReq(req, "admin");
  const admin = await buscarAdminId(payload.id);
  if (!admin || !admin.activo) {
    throw new ErrorApi(401, "Sesión inválida o cuenta desactivada");
  }

  req.administrador = admin;
  next();
}

/**
 * Verifica el token JWT del cliente desde cookie o cabecera Authorization.
 *
 * @param req - Petición HTTP entrante.
 * @param _res - Respuesta HTTP.
 * @param next - Función siguiente de Express.
 */
async function autenticarCliente(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const payload = verificarReq(req, "cliente");
  const cliente = await buscarCliId(payload.id);
  if (!cliente || !cliente.activo || !cliente.cuentaActiva) {
    throw new ErrorApi(401, "Sesión inválida o cuenta desactivada");
  }

  req.cliente = cliente;
  next();
}

// --- Internos ---

const payloadTokenSchema = z.object({
  id: z.string().uuid(),
  rol: z.enum(["admin", "cliente"]),
});

type PayloadToken = z.infer<typeof payloadTokenSchema>;

function extraerToken(req: Request): string | null {
  const cookieToken: unknown = req.cookies?.[config.cookie.nombre];
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  const cabeceraAuth = req.headers.authorization;
  if (cabeceraAuth?.startsWith("Bearer ")) {
    const token = cabeceraAuth.slice(7).trim();
    return token.length > 0 ? token : null;
  }

  return null;
}

function verificarReq(req: Request, rolEsperado: "admin" | "cliente"): PayloadToken {
  const token = extraerToken(req);
  if (!token) {
    throw new ErrorApi(401, "No autenticado");
  }

  try {
    const decodificado = jwt.verify(token, config.jwtSecret);
    const resultado = payloadTokenSchema.safeParse(decodificado);
    if (!resultado.success || resultado.data.rol !== rolEsperado) {
      throw new ErrorApi(401, "Token inválido");
    }

    return resultado.data;
  } catch (error) {
    if (error instanceof ErrorApi) {
      throw error;
    }
    throw new ErrorApi(401, "Token inválido o expirado");
  }
}

export { autenticarAdmin, autenticarCliente };
