import express from "express";
import {
  createUtilityLocation,
  getUtilityLocations,
  getUtilityLocation,
  updateUtilityLocation,
  deleteUtilityLocation,
} from "../controllers/utilityLocationController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";

const router = express.Router();

// CRUD Operations
router.post("/", upload.single("photo"), createUtilityLocation);
router.get("/", getUtilityLocations);
router.get("/:id", getUtilityLocation);
router.put("/:id", upload.single("photo"), updateUtilityLocation);
router.delete("/:id", deleteUtilityLocation);

export default router;
