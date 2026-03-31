import { Router } from "express";
import { getBarangays, getNorthSector, getGulfSector, getRangasSector, getCentralSector , addBarangays, deleteBarangays, updateBarangays } from "../controllers/barangaysControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
const router = Router();

router.get("/", getBarangays);
router.get("/central", getCentralSector);
router.get("/north", getNorthSector);
router.get("/gulf", getGulfSector);
router.get("/rangas", getRangasSector);
router.post("/add", upload.single("photo"), addBarangays);
router.delete("/delete/:id", deleteBarangays);
router.patch("/update/:id", upload.single("photo"), updateBarangays);

export default router;
