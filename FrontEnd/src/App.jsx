import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Register from "./pages/Register";
import ProtectedRoute from "./Components/ProtectedRoute";
import "./App.css";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin only */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute roles={["admin"]} element={<Dashboard />} />}
        />
        <Route
          path="/clients"
          element={<ProtectedRoute roles={["admin"]} element={<Clients />} />}
        />
        <Route
          path="/projects"
          element={<ProtectedRoute roles={["admin"]} element={<Projects />} />}
        />

        {/* Common route */}
        <Route
          path="/tasks"
          element={<ProtectedRoute roles={["admin", "staff"]} element={<Tasks />} />}
        />
      </Routes>
    </Router>
  );
}
