import express from "express";
import authRoutes from "./routes/authRoutes.js";
import clientRoutes from "./routes/ClientRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js"
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cookieParser());

app.use(cors({
  origin:"http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use("/api/auth", authRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/client", clientRoutes);
app.use("/api/admin/project", projectRoutes);
app.use("/api/task", taskRoutes);

export default app;
