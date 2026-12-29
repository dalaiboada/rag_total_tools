import { Router } from "express";
import { estado } from "@/controllers";

const router = Router();

router.get("/", estado.listar);
router.get("/:id", estado.obtenerPorId);
router.post("/", estado.crear);
router.patch("/:id", estado.actualizar);
router.delete("/:id", estado.eliminar);

export { router as estadoRoutes };
