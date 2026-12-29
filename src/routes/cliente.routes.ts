import { Router } from "express";
import { cliente } from "@/controllers";
import {
  autenticarAdmin,
  autenticarCliente,
} from "@/middlewares/autenticacion.middleware";

const router = Router();

// Rutas públicas de autenticación y registro web
router.post("/registro", cliente.registro);
router.post("/login", cliente.login);
router.post("/logout", cliente.logout);

// Rutas protegidas para el cliente autenticado
router.get("/perfil", autenticarCliente, cliente.obtenerPerfil);
router.patch("/perfil", autenticarCliente, cliente.actualizarPerfil);
router.patch("/cambiar-password", autenticarCliente, cliente.cambiarPassword);

// Rutas protegidas para administración de clientes
router.get("/", autenticarAdmin, cliente.listar);
router.get("/:id", autenticarAdmin, cliente.obtenerPorId);
router.post("/", autenticarAdmin, cliente.crear);
router.patch("/:id", autenticarAdmin, cliente.actualizar);
router.delete("/:id", autenticarAdmin, cliente.eliminar);

export { router as clienteRoutes };
