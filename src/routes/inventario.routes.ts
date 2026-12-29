import { Router } from "express";
import { inventario } from "@/controllers";

const router = Router();

router.get("/", inventario.listar);
router.get("/:id", inventario.obtenerPorId);
router.post("/", inventario.crear);
router.patch("/:id", inventario.actualizar);
router.delete("/:id", inventario.eliminar);

export { router as inventarioRoutes };
