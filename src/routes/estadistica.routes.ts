import { Router } from "express";
import { estadistica } from "@/controllers";

const router = Router();

router.get("/", estadistica.obtener);

export { router as estadisticaRoutes };
