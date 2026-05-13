import { Router } from "express";
import { login, logout, checkAuth } from "../controllers/authControllers.js";
import { protectRoutes, protectUserRoutes } from "../middlewares/authMiddlewares.js";
import { validate } from "../middlewares/validation.js";
import { loginSchema } from "../validation/authValidation.js";
import { checkUsernameSchema, registerSchema } from "../validation/userAuthValidation.js";
import { checkUsername, loginUser, logoutUser, registerUser } from "../controllers/user/userAuthControllers.js";

const router = Router();

//ADMIN AUTH ROUTES
router.post('/login', validate(loginSchema) , login);
router.post('/logout', logout);
router.get('/check', protectRoutes, checkAuth);

//USER AUTH ROUTES
router.post('/user-login', validate(loginSchema), loginUser);
router.post('/user-register', validate(registerSchema), registerUser);
router.delete('/user-logout', logoutUser);
router.get('/user-check', protectUserRoutes, checkAuth);
router.get('/check-username', validate(checkUsernameSchema), checkUsername);
export default router;