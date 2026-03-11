import { Router } from "express";
import { getMayors, addMayor, getCurrentMayor } from "../controllers/mayorController.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = Router();

router.get("/", getMayors);
router.get("/current", getCurrentMayor);
router.post("/add", upload.single("photo"), addMayor);
export default router;