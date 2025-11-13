import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { config } from "../../utils/constants";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    project: "",
    client_id: "",
    status: "In Progress",
  });
  const [errorMessage, setErrorMessage] = useState("");

  // ✅ Fetch Projects + Clients on mount
  useEffect(() => {
    fetchProjects();
    fetchClients();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axiosInstance.get("/admin/project/get", config);
      const data = res.data.projectData || res.data; // ✅ backend returns projectData
      if (Array.isArray(data)) setProjects(data);
      else setProjects([]);
      setErrorMessage("");
    } catch (err) {
      console.error("Error fetching projects:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong while loading projects.");
    }
  };

  const fetchClients = async () => {
    try {
      const res = await axiosInstance.get("/admin/client/get", config);
      const data = res.data.clientsData || res.data;
      if (Array.isArray(data)) setClients(data);
    } catch (err) {
      console.error("Error fetching clients:", err);
    }
  };

  // ✅ Handlers
  const handleAddProject = () => {
    setEditingProject(null);
    setFormData({ project: "", client_id: "", status: "In Progress" });
    setErrorMessage("");
    setShowForm(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setFormData({
      project: project.project, // ✅ fixed from title
      client_id: project.client_id,
      status: project.status,
    });
    setErrorMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      if (editingProject) {
        await axiosInstance.patch(
          "/admin/project/update",
          {
            project_id: editingProject.project_id,
            ...formData,
          },
          config
        );
      } else {
        await axiosInstance.post("/admin/project/create", formData, config);
      }

      setShowForm(false);
      setTimeout(fetchProjects, 200);
    } catch (err) {
      console.error("Error saving project:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong. Please try again.");
    }
  };

  const handleDelete = async (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await axiosInstance.delete(`/admin/project/delete/${projectId}`, config);
        setTimeout(fetchProjects, 200);
      } catch (err) {
        console.error("Error deleting project:", err);
        const backendMsg = err.response?.data?.message;
        if (backendMsg) setErrorMessage(backendMsg);
        else if (err.request)
          setErrorMessage("Server not responding. Please try again later.");
        else setErrorMessage("Something went wrong while deleting project.");
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Projects</h2>
        <button
          onClick={handleAddProject}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer"
        >
          + Add Project
        </button>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="mb-3 bg-red-50 border border-red-400 text-red-600 px-4 py-2 rounded-md">
          {errorMessage}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">Project</th>
              <th className="text-left p-3">Client</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => {
              const client = clients.find((c) => c.client_id === p.client_id);
              return (
                <tr key={p.project_id} className="border-t">
                  <td className="p-3">{p.project}</td> {/* ✅ fixed */}
                  <td className="p-3">{client ? client.name : "—"}</td>
                  <td className="p-3">{p.status}</td>
                  <td className="p-3">
                    <button
                      onClick={() => handleEditProject(p)}
                      className="text-blue-600 mr-3 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.project_id)}
                      className="text-red-500 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {projects.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No projects found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 flex justify-center items-center bg-[#f9fafb]/90 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editingProject ? "Edit Project" : "Add Project"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Project</label>
                <input
                  type="text"
                  value={formData.project}
                  onChange={(e) =>
                    setFormData({ ...formData, project: e.target.value })
                  }
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Client</label>
                <select
                  value={formData.client_id}
                  onChange={(e) =>
                    setFormData({ ...formData, client_id: e.target.value })
                  }
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Select Client</option>
                  {clients.map((c) => (
                    <option key={c.client_id} value={c.client_id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {errorMessage && (
                <p className="text-red-600 text-sm text-center">{errorMessage}</p>
              )}

              <div className="flex justify-end space-x-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                >
                  {editingProject ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
