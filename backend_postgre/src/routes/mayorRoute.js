import { Router } from "express";
import { getMayors, addMayor } from "../controllers/mayorController.js";

const route = Router();

route.get("/", getMayors);
route.post("/add", addMayor);
export default route;