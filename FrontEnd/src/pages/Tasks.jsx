import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { config } from "../../utils/constants";
import { useAuth } from "../Context/AuthContext";

export default function Tasks() {
  const { user } = useAuth();
  const userRole = user?.role;

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    task: "",
    project_id: "",
    project: "",
    deadline: "",
    status: "Pending",
  });
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch tasks and projects
  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axiosInstance.get("/task/get", config);
      const data = res.data.taskData || res.data;
      if (Array.isArray(data)) setTasks(data);
      else setTasks([]);
      setErrorMessage("");
    } catch (err) {
      console.error("Error fetching tasks:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong while loading tasks.");
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await axiosInstance.get("/admin/project/get", config);
      const data = res.data.projectData || res.data;
      if (Array.isArray(data)) setProjects(data);
    } catch (err) {
      console.error("Error fetching projects:", err);
    }
  };

  // Handlers
  const handleAddTask = () => {
    setEditingTask(null);
    setFormData({
      task: "",
      project_id: "",
      project: "",
      deadline: "",
      status: "Pending",
    });
    setErrorMessage("");
    setShowForm(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData({
      task: task.task,
      project_id: task.project_id,
      project: task.project,
      deadline: task.deadline ? task.deadline.split("T")[0] : "",
      status: task.status,
    });
    setErrorMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      // Staff can only update status
      if (userRole === "staff" && editingTask) {
        await axiosInstance.patch(
          "/task/update",
          {
            task_id: editingTask.task_id,
            project_id: editingTask.project_id,
            task: editingTask.task,
            project: editingTask.project,
            deadline: editingTask.deadline,
            status: formData.status,
          },
          config
        );
      } else if (editingTask) {
        // Admin update
        await axiosInstance.patch(
          "/task/update",
          {
            task_id: editingTask.task_id,
            ...formData,
          },
          config
        );
      } else {
        // Admin create
        await axiosInstance.post("/task/create", formData, config);
      }

      setShowForm(false);
      setTimeout(fetchTasks, 300);
    } catch (err) {
      console.error("Error saving task:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong. Please try again.");
    }
  };

  const handleDelete = async (taskId) => {
    if (userRole !== "admin") {
      alert("Only admin can delete tasks!");
      return;
    }

    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await axiosInstance.delete(`/admin/task/delete/${taskId}`, config);
        setTimeout(fetchTasks, 300);
      } catch (err) {
        console.error("Error deleting task:", err);
        const backendMsg = err.response?.data?.message;
        if (backendMsg) setErrorMessage(backendMsg);
        else if (err.request)
          setErrorMessage("Server not responding. Please try again later.");
        else setErrorMessage("Something went wrong while deleting task.");
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Tasks</h2>

        {/* Only Admin Can Add Task */}
        {userRole === "admin" && (
          <button
            onClick={handleAddTask}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer"
          >
            + Add Task
          </button>
        )}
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
              <th className="text-left p-3">Task</th>
              <th className="text-left p-3">Project</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Deadline</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => {
              const project = projects.find((p) => p.project_id === t.project_id);
              return (
                <tr key={t.task_id} className="border-t">
                  <td className="p-3">{t.task}</td>
                  <td className="p-3">{project ? project.project : "—"}</td>
                  <td className="p-3">{t.status}</td>
                  <td className="p-3">{t.deadline?.split("T")[0]}</td>
                  <td className="p-3">
                    {userRole === "admin" ? (
                      <>
                        <button
                          onClick={() => handleEditTask(t)}
                          className="text-blue-600 mr-3 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(t.task_id)}
                          className="text-red-500 cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleEditTask(t)}
                        className="text-blue-600 cursor-pointer"
                      >
                        Update Status
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {tasks.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-4 text-gray-500">
                  No tasks found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 flex justify-center items-center bg-[#f9fafb]/90 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editingTask
                ? userRole === "staff"
                  ? "Update Task Status"
                  : "Edit Task"
                : "Add Task"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Task Name */}
              <div>
                <label className="block text-sm font-medium mb-1">Task</label>
                <input
                  type="text"
                  value={formData.task}
                  onChange={(e) =>
                    setFormData({ ...formData, task: e.target.value })
                  }
                  required
                  disabled={userRole !== "admin"}
                  className={`w-full border rounded-md p-2 outline-none ${
                    userRole !== "admin"
                      ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                      : ""
                  }`}
                />
              </div>

              {/* Project */}
              <div>
                <label className="block text-sm font-medium mb-1">Project</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => {
                    const selectedProject = projects.find(
                      (p) => p.project_id === e.target.value
                    );
                    setFormData({
                      ...formData,
                      project_id: e.target.value,
                      project: selectedProject ? selectedProject.project : "",
                    });
                  }}
                  required
                  disabled={userRole !== "admin"}
                  className={`w-full border rounded-md p-2 outline-none ${
                    userRole !== "admin"
                      ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.project_id} value={p.project_id}>
                      {p.project}
                    </option>
                  ))}
                </select>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium mb-1">Deadline</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  required
                  disabled={userRole !== "admin"}
                  className={`w-full border rounded-md p-2 outline-none ${
                    userRole !== "admin"
                      ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                      : ""
                  }`}
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Pending">Pending</option>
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
                  {editingTask
                    ? userRole === "staff"
                      ? "Update"
                      : "Save"
                    : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
