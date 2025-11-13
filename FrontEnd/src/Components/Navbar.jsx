import axiosInstance from "../../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { config } from "../../utils/constants";

export default function Navbar({ toggleSidebar }) {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const handleLogout = async () => {
    try {
      await axiosInstance.get("/auth/logout", config);
      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <nav className="bg-white shadow-sm flex items-center justify-between px-4 py-3 sticky top-0 z-20 border-b">
      {/* Left section: Logo + Mobile menu button */}
      <div className="flex items-center gap-3">
        {/* Mobile Sidebar Toggle */}
        <button
          className="md:hidden text-gray-700 text-2xl"
          onClick={toggleSidebar}
        >
          ☰
        </button>

        {/* App Title */}
        <h1 className="text-xl font-semibold text-blue-600 tracking-wide">
          M-BOP
        </h1>
      </div>

      {/* Right section: User Info + Logout */}
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-gray-700 text-sm font-medium capitalize">
            {user.role}
          </span>
        )}
        <button
          onClick={handleLogout}
          className="text-sm text-blue-600 hover:bg-blue-700 hover:text-white cursor-pointer border border-blue-600 px-3 py-1 rounded-md transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
