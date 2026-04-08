import express from "express";
import {
  getMapData,
  getLocationDetails,
  searchLocations,
  getMunicipalityBoundary,
} from "../controllers/mapController.js";

const router = express.Router();

// Public routes (no authentication needed for viewing)
router.get("/data", getMapData);
router.get("/search", searchLocations);
router.get("/boundary", getMunicipalityBoundary);
router.get("/location/:type/:id", getLocationDetails);

export default router;
