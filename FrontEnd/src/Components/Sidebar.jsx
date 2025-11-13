import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { user } = useAuth();

  const allMenu = [
    { name: "Dashboard", path: "/dashboard", role: "admin" },
    { name: "Clients", path: "/clients", role: "admin" },
    { name: "Projects", path: "/projects", role: "admin" },
    { name: "Tasks", path: "/tasks", role: "staff" }, // visible for all
  ];

  const menu =
    user?.role === "admin"
      ? allMenu
      : allMenu.filter((item) => item.name === "Tasks");

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-40 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-60 bg-white border-r transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-200 ease-in-out z-30`}
      >
        <div className="p-4 font-bold text-blue-600 text-lg">M-BOP Menu</div>
        <nav className="flex flex-col space-y-2 p-4">
          {menu.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={toggleSidebar}
              className="text-gray-700 hover:bg-blue-100 px-3 py-2 rounded-md font-medium"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
