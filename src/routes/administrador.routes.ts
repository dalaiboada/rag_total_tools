import { Router } from "express";
import { administrador } from "@/controllers";
import { autenticarAdmin } from "@/middlewares/autenticacion.middleware";

const router = Router();

// Rutas públicas de autenticación 
router.post("/login", administrador.login);
router.post("/logout", administrador.logout);

// Rutas protegidas
//router.use(autenticarAdmin);

router.get("/perfil", administrador.obtenerPerfil);
router.patch("/perfil", administrador.actualizarPerfil);
router.patch("/cambiar-password", administrador.cambiarPassword);
router.get("/", administrador.listar);
router.get("/:id", administrador.obtenerPorId);

router.post("/", administrador.crear);
router.patch("/:id", administrador.actualizar);
router.delete("/:id", administrador.eliminar);

export { router as administradorRoutes };
