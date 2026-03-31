import { Router } from "express";
import { getHomepage, addHomepage, deleteHomepage, updateHomepage } from "../controllers/homepageControllers.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = Router();

router.get("/", getHomepage);
router.post("/add", upload.single("photo"), addHomepage);
router.delete("/delete/:id", deleteHomepage);
router.patch("/update/:id", upload.single("photo"), updateHomepage);

export default router;