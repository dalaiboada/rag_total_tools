import { count } from "drizzle-orm";
import { db } from "@/db";
import { categorias, clientes, productos, sedes, subcategorias } from "@/db/schemas";

interface Estadisticas {
  productos: number;
  categorias: number;
  subcategorias: number;
  sedes: number;
  clientes: number;
}

async function contarTotales(): Promise<Estadisticas> {
  const [[prods], [cats], [subcats], [totalSedes], [totalClientes]] = await Promise.all([
    db.select({ total: count() }).from(productos),
    db.select({ total: count() }).from(categorias),
    db.select({ total: count() }).from(subcategorias),
    db.select({ total: count() }).from(sedes),
    db.select({ total: count() }).from(clientes),
  ]);

  return {
    productos: prods.total,
    categorias: cats.total,
    subcategorias: subcats.total,
    sedes: totalSedes.total,
    clientes: totalClientes.total,
  };
}

export { contarTotales };
export type { Estadisticas };
