import { Router } from "express";
import { getCurrentMayor, getPastMayors } from "../controllers/publicController.js";

const router = Router();

router.get("/current", getCurrentMayor);
router.get("/past", getPastMayors);

export default router ;