import { Router } from "express";
import { categoria } from "@/controllers";

const router = Router();

router.get("/", categoria.listar);
router.get("/slug/:slug", categoria.obtenerPorSlug);
router.get("/:id", categoria.obtenerPorId);
router.post("/", categoria.crear);
router.patch("/:id", categoria.actualizar);
router.delete("/:id", categoria.eliminar);

export { router as categoriaRoutes };
