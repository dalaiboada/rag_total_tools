import { Router } from "express";
import { subcategoria } from "@/controllers";

const router = Router();

router.get("/", subcategoria.listar);
router.get("/slug/:slug", subcategoria.obtenerPorSlug);
router.get("/:id", subcategoria.obtenerPorId);
router.post("/", subcategoria.crear);
router.patch("/:id", subcategoria.actualizar);
router.delete("/:id", subcategoria.eliminar);

export { router as subcategoriaRoutes };
