import { Router } from "express";
import { getLegislatives, getCurrentLegislatives, getPastLegislatives, addLegislative, deleteLegislative, updateLegislative } from "../controllers/legislativeController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { legislativeSchema } from "../validation/legislativeValidation.js";

const router = Router();

router.get("/", getLegislatives);
router.get("/current", getCurrentLegislatives);
router.get("/past", getPastLegislatives);
router.post("/add", upload.single("photo"), validate(legislativeSchema), addLegislative);
router.delete("/delete/:id", deleteLegislative);
router.patch("/update/:id", upload.single("photo"), validate(legislativeSchema), updateLegislative);


export default router;
