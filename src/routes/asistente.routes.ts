import { Router } from "express";
import { asistente } from "@/controllers";

const router = Router();

router.get("/estado", asistente.verEstado);
router.post("/reiniciar", asistente.reiniciar);
router.get("/configuracion", asistente.verConfig);
router.patch("/configuracion", asistente.actConfig);
router.get("/conversaciones", asistente.listarConvs);
router.get("/conversaciones/:id/mensajes", asistente.verMsgs);
router.patch("/conversaciones/:id/estado", asistente.cambiarEstado);

export { router as asistenteRoutes };
