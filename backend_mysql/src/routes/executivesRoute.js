import { Router } from "express";
import { getExecutives, getViceMayor, getPastViceMayor, getMunicipalCouncilor, getPastMunicipalCouncilor, addExecutives, deleteExecutives, updateExecutives } from "../controllers/executivesController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = Router();

router.get("/", getExecutives);
router.get("/current/vicemayor", getViceMayor);
router.get("/past/vicemayor", getPastViceMayor);
router.get("/current/councilor", getMunicipalCouncilor);
router.get("/past/councilor", getPastMunicipalCouncilor);
router.post("/add", upload.single("photo"), addExecutives);
router.delete("/delete/:id", deleteExecutives);
router.patch("/update/:id", upload.single("photo"), updateExecutives);


export default router;