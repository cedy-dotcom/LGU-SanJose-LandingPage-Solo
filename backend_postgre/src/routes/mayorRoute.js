import { Router } from "express";
import { getmayor, addmayor } from "../controllers/mayorController.js";

const route = Router();

route.get("/", getmayor);
route.post("/add", addmayor);
export default route;