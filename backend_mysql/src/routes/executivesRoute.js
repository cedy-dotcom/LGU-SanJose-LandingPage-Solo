import { Router } from "express";
import { getExecutives, getViceMayor, getPastViceMayor, getMunicipalCouncilor, getPastMunicipalCouncilor, addExecutives, deleteExecutives, updateExecutives } from "../controllers/executivesController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { executiveSchema } from "../validation/executiveValidation.js";

const router = Router();

router.get("/", getExecutives);
router.get("/current/vicemayor", getViceMayor);
router.get("/past/vicemayor", getPastViceMayor);
router.get("/current/councilor", getMunicipalCouncilor);
router.get("/past/councilor", getPastMunicipalCouncilor);
router.post("/add", upload.single("photo"), validate(executiveSchema), addExecutives);
router.delete("/delete/:id", deleteExecutives);
router.patch("/update/:id", upload.single("photo"), validate(executiveSchema), updateExecutives);


export default router;