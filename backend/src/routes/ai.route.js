import express from "express";
import userMiddleware from "../middleware/user.middleware.js";
import aiPrompt, { getAiHistory } from "../controller/ai.controller.js";

const router = express.Router();

router.post("/tasksolution",userMiddleware, aiPrompt);
router.get("/history", userMiddleware, getAiHistory);



export default router;