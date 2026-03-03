import { Router } from "express";
import { getmayor } from "../controllers/mayorController.js";

const route = Router();

route.get("/", getmayor);

export default route;
