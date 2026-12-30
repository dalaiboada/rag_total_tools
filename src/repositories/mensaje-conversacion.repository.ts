import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { mensajesConv } from "@/db/schemas";
import type { MensajeConv, NuevoMsgConv } from "@/db/schemas";

async function listarMsgsConv(convId: string): Promise<MensajeConv[]> {
  return db
    .select()
    .from(mensajesConv)
    .where(eq(mensajesConv.conversacionId, convId))
    .orderBy(asc(mensajesConv.createdAt));
}

async function listarUltimosMsgs(
  convId: string,
  limite: number,
): Promise<MensajeConv[]> {
  if (limite <= 0) {
    return [];
  }

  const recientes = await db
    .select()
    .from(mensajesConv)
    .where(eq(mensajesConv.conversacionId, convId))
    .orderBy(desc(mensajesConv.createdAt))
    .limit(limite);

  return recientes.reverse();
}

async function crearMsgConv(datos: NuevoMsgConv): Promise<MensajeConv> {
  const [creado] = await db.insert(mensajesConv).values(datos).returning();
  return creado;
}

export {
  listarMsgsConv,
  listarUltimosMsgs,
  crearMsgConv,
};
