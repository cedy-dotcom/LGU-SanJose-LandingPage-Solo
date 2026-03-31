import { Router } from "express";
import { getCurrentMayor, getPastMayors,getViceMayor, getMunicipalCouncilor, getTouristSpot, getFestival, getNorthSector, getGulfSector, getRangasSector, getCentralSector, getCaptain, getCouncilors, getSecretary, getTreasurer, getSKChairman, getOfficialsByBarangayId, getHomepage, getEvents } from "../controllers/publicController.js";
import { get } from "node:http";

const router = Router();

// Public routes for about us page
router.get("/mayor/current", getCurrentMayor);
router.get("/mayor/past", getPastMayors);
router.get("/executives/current/vice-mayor", getViceMayor);
router.get("/executives/current/municipal-councilor", getMunicipalCouncilor);

// Public routes for tourism page
router.get("/tourism/tourist-spots", getTouristSpot);
router.get("/tourism/festival", getFestival);

// Public route for homepage
router.get("/homepage", getHomepage);

// Public route for events
router.get("/events", getEvents);

// Public route for barangay page
router.get("/barangay/sectors/north", getNorthSector);
router.get("/barangay/sectors/gulf", getGulfSector);
router.get("/barangay/sectors/rangas", getRangasSector);
router.get("/barangay/sectors/central", getCentralSector);
router.get("/barangay/officials/captain", getCaptain);
router.get("/barangay/officials/councilors", getCouncilors);
router.get("/barangay/officials/secretary", getSecretary);
router.get("/barangay/officials/treasurer", getTreasurer);
router.get("/barangay/officials/sk-chairman", getSKChairman);
router.get("/barangay/officials/:barangayId", getOfficialsByBarangayId);

export default router ;