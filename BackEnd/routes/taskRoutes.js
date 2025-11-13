import {Router} from "express";
//import authAdmin from "../middleware/authMiddlewareAdmin.js";
import {createTask, getTasks, updateTask, deleteTask } from "../Controllers/taskControllers.js";

const router = Router();

// Authorization
// router.use(authAdmin);

// Create Project
router.post("/create", createTask);

// Get Projects
router.get("/get", getTasks);

// Update Project
router.patch("/update", updateTask);

// Delete Project
router.delete("/delete/:id", deleteTask);


export default router;