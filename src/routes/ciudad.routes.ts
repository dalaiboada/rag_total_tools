import { Router } from "express";
import { ciudad } from "@/controllers";

const router = Router();

router.get("/", ciudad.listar);
router.get("/:id", ciudad.obtenerPorId);
router.post("/", ciudad.crear);
router.patch("/:id", ciudad.actualizar);
router.delete("/:id", ciudad.eliminar);

export { router as ciudadRoutes };
