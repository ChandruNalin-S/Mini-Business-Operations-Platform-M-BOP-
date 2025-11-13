import {Router} from "express";
import authAdmin from "../middleware/authMiddlewareAdmin.js";
import {createProject, getProjects, updateProject, deleteProject } from "../Controllers/projectControllers.js";

const router = Router();

// Create Project
router.post("/create",authAdmin, createProject);

// Get Projects
router.get("/get",getProjects );

// Update Project
router.patch("/update",authAdmin,updateProject);

// Delete Project
router.delete("/delete/:id", authAdmin, deleteProject);


export default router;