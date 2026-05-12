import express from "express";
import {
  createUtilityLocation,
  getUtilityLocations,
  getUtilityLocation,
  updateUtilityLocation,
  deleteUtilityLocation,
} from "../controllers/utilityLocationController.js";
import { upload } from "../middlewares/uploadMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { utilityLocationSchema } from "../validation/utilityLocationValidation.js";

const router = express.Router();

// CRUD Operations
router.post("/", upload.single("photo"), validate(utilityLocationSchema), createUtilityLocation);
router.get("/", getUtilityLocations);
router.get("/:id", getUtilityLocation);
router.patch("/:id", upload.single("photo"), validate(utilityLocationSchema), updateUtilityLocation);
router.delete("/:id", deleteUtilityLocation);

export default router;
