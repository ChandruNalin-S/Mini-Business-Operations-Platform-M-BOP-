import express from "express";
import {RefreshAccessToken, Login, Register, LogOut, isAuth } from "../Controllers/authControllers.js";

const router = express.Router();

// Login Route
router.post("/login",Login);

// Register Route
router.post("/register",Register);

// LogOut Route
router.get("/logout", LogOut);

// Refresh Route
router.get("/refresh", RefreshAccessToken);

// Is Auth
router.get("/isAuth",isAuth);

export default router;

