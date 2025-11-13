import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";

export default function Dashboard() {
  const [stats, setStats] = useState({
    activeClients: 0,
    projectsInProgress: 0,
    pendingTasks: 0,
    completedTasks: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/admin/dashboard/get", {
          withCredentials: true, 
        });
        setStats(res.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
    };
    fetchData();
  }, []);

  const cards = [
    { title: "Active Clients", count: stats.activeClients },
    { title: "Projects In Progress", count: stats.projectsInProgress },
    { title: "Pending Tasks", count: stats.pendingTasks },
    { title: "Completed Tasks", count: stats.completedTasks },
  ];

  return (
    <DashboardLayout>
      <h2 className="text-2xl font-semibold mb-6 text-gray-800">
        Dashboard Overview
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-2xl shadow-sm text-center"
          >
            <p className="text-sm text-gray-500">{c.title}</p>
            <h3 className="text-3xl font-bold text-blue-600 mt-2">{c.count}</h3>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
