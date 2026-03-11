import { Router } from "express";
import { getMayors, addMayor } from "../controllers/mayorController.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const route = Router();

route.get("/", getMayors);
route.post("/add", upload.single("photo"), addMayor);
export default route;