import { Router } from "express";
import { getEvents, addEvents, deleteEvents, updateEvents } from "../controllers/eventsControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { eventSchema } from "../validation/eventsValidation.js";

const router = Router()

router.get("/", getEvents);
router.post("/add", upload.single("photo"), validate(eventSchema), addEvents);
router.delete("/delete/:id", deleteEvents);
router.patch("/update/:id", upload.single("photo"), validate(eventSchema), updateEvents);

export default router;
