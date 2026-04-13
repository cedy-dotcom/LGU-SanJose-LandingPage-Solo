import { Router } from "express";
import { login, logout, checkAuth } from "../controllers/authControllers.js";
import { protectRoutes } from "../middlewares/authMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { loginSchema } from "../validation/authValidation.js";

const router = Router();

router.post('/login', validate(loginSchema) , login);
router.post('/logout', logout);
router.get('/check', protectRoutes, checkAuth);

export default router;