import { Router } from "express";
import { getMayors, addMayor, getCurrentMayor, getPastMayors, deleteMayors, updateMayors } from "../controllers/mayorControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { mayorSchema } from "../validation/mayorValidation.js";

const router = Router();

router.get("/", getMayors);
router.get("/past", getPastMayors);
router.get("/current", getCurrentMayor);
router.post("/add", upload.single("photo"), validate(mayorSchema), addMayor);
router.delete("/delete/:id", deleteMayors);
router.patch("/update/:id", upload.single("photo"), validate(mayorSchema), updateMayors);

export default router;