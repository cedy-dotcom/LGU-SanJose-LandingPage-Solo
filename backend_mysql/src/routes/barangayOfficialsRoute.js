import { Router } from "express";
import { getOfficials, getOfficialsByBarangay, getCaptain, getCouncilors, getSecretary, getTreasurer, getSKChairman, addOfficials, deleteOfficials, updateOfficials } from "../controllers/barangayOfficialsController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = Router();

router.get("/", getOfficials);
router.get("/current/captain", getCaptain);
router.get("/current/councilor", getCouncilors);
router.get("/current/secretary", getSecretary);
router.get("/current/treasurer", getTreasurer);
router.get("/current/sk-chairman", getSKChairman);
router.get("/:barangayId", getOfficialsByBarangay);
router.post("/add", upload.single("photo"), addOfficials);
router.delete("/delete/:id", deleteOfficials);
router.patch("/update/:id", upload.single("photo"), updateOfficials);



export default router;
