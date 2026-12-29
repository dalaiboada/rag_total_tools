import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { config } from "@/config";
import {
  administradorRoutes,
  categoriaRoutes,
  ciudadRoutes,
  clienteRoutes,
  estadisticaRoutes,
  estadoRoutes,
  healthRoutes,
  inventarioRoutes,
  manualChunkRoutes,
  productoRoutes,
  sedeRoutes,
  subcategoriaRoutes,
} from "@/routes";
import { manejarErrores } from "@/middlewares/error.middleware";
import {
  detenerMensajeria,
  enviarMensaje,
  iniciarMensajeria,
  obtenerEstadoCanal,
  verificarIa,
} from "@/services";

const app = express();
app.use(cors());
app.use(morgan(config.nodeEnv === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(cookieParser());

app.use('/health', healthRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/subcategorias', subcategoriaRoutes);
app.use('/productos', productoRoutes);
app.use('/manuales-chunks', manualChunkRoutes);
app.use('/estados', estadoRoutes);
app.use('/ciudades', ciudadRoutes);
app.use('/sedes', sedeRoutes);
app.use('/inventarios', inventarioRoutes);
app.use('/administradores', administradorRoutes);
app.use('/clientes', clienteRoutes);
app.use('/estadisticas', estadisticaRoutes);
app.use(manejarErrores);

const servidor = app.listen(config.puerto, () => {
  console.log(`Servidor en http://localhost:${config.puerto} (${config.nodeEnv})`);
  //void verificarIa();
  //void iniciarCanalPrueba();
});

let cerrando = false;

async function cerrarAplicacion(senal: string): Promise<void> {
  if (cerrando) {
    return;
  }
  cerrando = true;
  console.log(`Recibida señal ${senal}, cerrando servidor y mensajería...`);

  try {
    await detenerMensajeria();
  } catch (error) {
    console.error("Error al detener mensajería:", error);
  }

  servidor.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => {
  void cerrarAplicacion("SIGINT");
});

process.on("SIGTERM", () => {
  void cerrarAplicacion("SIGTERM");
});

async function iniciarCanalPrueba(): Promise<void> {
  console.log('iniciando mensajería')
  await iniciarMensajeria();
  if (obtenerEstadoCanal() === "conectado") {
    console.log("Mensajería de WhatsApp iniciada y conectada.");
    await enviarMensaje("584149095050", "Prueba desde Total Tools");
    console.log("Mensaje de prueba enviado correctamente.");
  }
  else {
    console.log('desconectado')
  }
}
