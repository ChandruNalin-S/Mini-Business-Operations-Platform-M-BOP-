import { Router } from "express";
import authAdmin from "../middleware/authMiddlewareAdmin.js";
import { createClient, updateClient, deleteClient, getClients} from "../Controllers/clientControllers.js";

const router = Router();

// Authorization 
router.use(authAdmin);

// Create Client
router.post("/create",createClient);

// Get Client
router.get("/get",getClients);

// Update Client
router.patch("/update",updateClient);

// Delete Client
router.delete("/delete/:id",deleteClient);


export default router;