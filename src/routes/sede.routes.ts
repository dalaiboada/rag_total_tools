import { Router } from "express";
import { sede } from "@/controllers";

const router = Router();

router.get("/", sede.listar);
router.get("/:id", sede.obtenerPorId);
router.post("/", sede.crear);
router.patch("/:id", sede.actualizar);
router.delete("/:id", sede.eliminar);

export { router as sedeRoutes };
