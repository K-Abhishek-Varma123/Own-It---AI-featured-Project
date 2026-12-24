import express from "express";
import userController from "../controller/user.controller.js";
import userMiddleware from "../middleware/user.middleware.js";
const router = express.Router();

/**
 * /api/auth/register
 */
router.post("/register",userController.registerUser);

/**
 * /api/auth/login
 */
router.post("/login",userController.login);
/**
 * /api/auth/logout
 */
router.post("/logout", userController.logout);
/**
 * /api/auth/me
 */
router.get("/me", userMiddleware, userController.authMe);


export default router;