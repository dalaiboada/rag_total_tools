import "dotenv/config";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@/db/schemas";

const pool = new pg.Pool({
  connectionString: process.env.DB_URL,
});

const db = drizzle(pool, { schema });

/**
 * Verifica que la conexión con PostgreSQL esté activa.
 *
 * @returns Verdadero si la base de datos responde, falso en caso contrario.
 */
async function verificarConexion(): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    console.log("Conexión a PostgreSQL exitosa");
    return true;
  } catch (error) {
    console.log("Error al verificar conexión a PostgreSQL:", error);
    return false;
  }
}

export { db, pool, verificarConexion };
