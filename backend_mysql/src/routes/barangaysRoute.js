import { Router } from "express";
import { getBarangays, getNorthSector, getGulfSector, getRangasSector, getCentralSector , addBarangays, deleteBarangays, updateBarangays } from "../controllers/barangaysControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { barangaySchema } from "../validation/barangayValidation.js";
const router = Router();

router.get("/", getBarangays);
router.get("/central", getCentralSector);
router.get("/north", getNorthSector);
router.get("/gulf", getGulfSector);
router.get("/rangas", getRangasSector);
router.post("/add", upload.single("photo"), validate(barangaySchema),  addBarangays);
router.delete("/delete/:id", deleteBarangays);
router.patch("/update/:id", upload.single("photo"), validate(barangaySchema), updateBarangays);

export default router;
