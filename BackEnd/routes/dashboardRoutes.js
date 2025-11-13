import { Router } from "express";
import authAdmin from "../middleware/authMiddlewareAdmin.js";
import {getDashboardDetails} from "../Controllers/dashboardControllers.js"

const router = Router();

// Auth Admin
router.use(authAdmin);

//Get DashBoard
router.get("/get",getDashboardDetails);


export default router;