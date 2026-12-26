import express from "express";
import { login, register,logout } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = express.Router();



router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", verifyJWT, logout);


export default router;
