import { Router } from "express";
import { getTourism, getTouristSpot, getFestival, addTourism, deleteTourism, updateTourism } from "../controllers/tourismControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = Router()

router.get("/", getTourism);
router.get("/spot", getTouristSpot);
router.get("/festival", getFestival);
router.post("/add", upload.single("photo"), addTourism);
router.delete("/delete/:id", deleteTourism);
router.patch("/update/:id", upload.single("photo"), updateTourism);


export default router;
