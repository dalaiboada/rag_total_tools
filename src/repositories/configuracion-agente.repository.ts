import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configAgente } from "@/db/schemas";
import type {
  ActConfigAgente,
  ConfigAgente,
  NuevaConfigAgente,
} from "@/db/schemas";

async function buscarConfigAgente(): Promise<ConfigAgente | null> {
  const [config] = await db.select().from(configAgente).limit(1);
  return config ?? null;
}

async function crearConfigAgente(
  datos: NuevaConfigAgente,
): Promise<ConfigAgente> {
  const [creada] = await db.insert(configAgente).values(datos).returning();
  return creada;
}

async function actConfigAgente(
  id: string,
  datos: ActConfigAgente,
): Promise<ConfigAgente | null> {
  const [actualizada] = await db
    .update(configAgente)
    .set({ ...datos, updatedAt: new Date() })
    .where(eq(configAgente.id, id))
    .returning();

  return actualizada ?? null;
}

export {
  buscarConfigAgente,
  crearConfigAgente,
  actConfigAgente,
};
