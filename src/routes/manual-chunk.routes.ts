import { Router } from "express";

import { manualChunk } from "@/controllers";

const router = Router();

router.get("/", manualChunk.listar);
router.get("/buscar", manualChunk.buscar);
router.get("/producto/:productoId", manualChunk.listarPorProd);
router.get("/:id", manualChunk.obtenerPorId);

export { router as manualChunkRoutes };
