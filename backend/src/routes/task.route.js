import express from "express";
import userMiddleware from "../middleware/user.middleware.js";
import taskController from "../controller/task.controller.js"; 


const router = express.Router();

/**
 * /api/tasks
 */
router.get("/tasks",userMiddleware, taskController.getTask);
router.get("/history",userMiddleware, taskController.getHistory);
//single task fetch
router.get("/getonetask/:id",userMiddleware, taskController.getOneTask);
/**
 * /api/createtask
 */
router.post("/createtask",userMiddleware, taskController.createTask);

/**
 * /api/deletetask
 */
router.delete("/deletetask/:id",userMiddleware, taskController.deleteTask);

/**
 * /api/updatetask
 */
router.patch("/updatetask/:id",userMiddleware, taskController.updateTask);
/**
 * /api/done
 */
router.delete("/done/:id",userMiddleware,taskController.done);


export default router;