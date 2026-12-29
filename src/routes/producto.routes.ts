import { Router } from "express";
import { producto } from "@/controllers";

const router = Router();

router.get("/", producto.listar);
router.get("/mas-vendidos", producto.masVendidos);
router.get("/sku/:sku", producto.obtenerPorSku);
router.get("/:id", producto.obtenerPorId);
router.post("/", producto.crear);
router.patch("/:id", producto.actualizar);
router.delete("/:id", producto.eliminar);

export { router as productoRoutes };
