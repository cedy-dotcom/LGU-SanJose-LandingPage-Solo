import { Router } from "express";
import { getmayor } from "../controllers/mayorController.js";

const router = Router();

router.get("/", getmayor);

export default router;