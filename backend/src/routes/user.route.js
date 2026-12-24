import express from "express";
import userController from "../controller/user.controller.js";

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


export default router;