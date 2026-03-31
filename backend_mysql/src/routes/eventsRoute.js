import { Router } from "express";
import { getEvents, addEvents, deleteEvents, updateEvents } from "../controllers/eventsControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = Router()

router.get("/", getEvents);
router.post("/add", upload.single("photo"), addEvents);
router.delete("/delete/:id", deleteEvents);
router.patch("/update/:id", upload.single("photo"), updateEvents);

export default router;
