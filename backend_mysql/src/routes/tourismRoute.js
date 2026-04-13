import { Router } from "express";
import { getTourism, getTouristSpot, getFestival, addTourism, deleteTourism, updateTourism } from "../controllers/tourismControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { tourismSchema } from "../validation/tourismValidation.js";

const router = Router()

router.get("/", getTourism);
router.get("/spot", getTouristSpot);
router.get("/festival", getFestival);
router.post("/add", upload.single("photo"), validate(tourismSchema), addTourism);
router.delete("/delete/:id", deleteTourism);
router.patch("/update/:id", upload.single("photo"), validate(tourismSchema), updateTourism);


export default router;
