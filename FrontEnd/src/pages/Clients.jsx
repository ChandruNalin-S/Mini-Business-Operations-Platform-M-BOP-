import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useClients } from "../Hooks/useClients";
import { config } from "../../utils/constants";
import axiosInstance from "../../utils/axiosInstance";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", status: "Active" });
  const [errorMessage, setErrorMessage] = useState("");

  // ✅ Load clients initially
  useClients(setClients, setErrorMessage);

  // ✅ Refresh manually (safe + consistent)
  const refreshClients = async () => {
    try {
      const res = await axiosInstance.get("/admin/client/get", config);
      const data = res.data.clientsData || res.data;
      if (Array.isArray(data)) setClients(data);
      setErrorMessage("");
    } catch (err) {
      console.error("Error refreshing clients:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong while refreshing clients.");
    }
  };

  // --- Modal Handlers ---
  const handleAddClient = () => {
    setEditingClient(null);
    setFormData({ name: "", email: "" });
    setErrorMessage("");
    setShowForm(true);
  };

  const handleEditClient = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      status: client.status,
    });
    setErrorMessage("");
    setShowForm(true);
  };

  // --- Add or Update ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      if (editingClient) {
        await axiosInstance.patch(
          "/admin/client/update",
          {
            client_id: editingClient.client_id,
            ...formData,
          },
          config
        );
      } else {
        const { name, email } = formData;
        await axiosInstance.post("/admin/client/create", { name, email }, config);
      }

      setShowForm(false);

      //  Avoid React crash by refreshing after modal closes
      setTimeout(refreshClients, 200);
    } catch (err) {
      console.error("Error saving client:", err);
      const backendMsg = err.response?.data?.message;
      if (backendMsg) setErrorMessage(backendMsg);
      else if (err.request)
        setErrorMessage("Server not responding. Please try again later.");
      else setErrorMessage("Something went wrong. Please try again.");
    }
  };

  // --- Delete Client ---
  const handleDelete = async (clientId) => {
    if (window.confirm("Are you sure you want to delete this client?")) {
      try {
        await axiosInstance.delete(`/admin/client/delete/${clientId}`, config);
        setTimeout(refreshClients, 200);
      } catch (err) {
        console.error("Error deleting client:", err);
        const backendMsg = err.response?.data?.message;
        if (backendMsg) setErrorMessage(backendMsg);
        else if (err.request)
          setErrorMessage("Server not responding. Please try again later.");
        else setErrorMessage("Something went wrong while deleting the client.");
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Clients</h2>
        <button
          onClick={handleAddClient}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer"
        >
          + Add Client
        </button>
      </div>

      {/* Error Banner (global) */}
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
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.client_id} className="border-t">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.status}</td>
                <td className="p-3">
                  <button
                    onClick={() => handleEditClient(c)}
                    className="text-blue-600 mr-3 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.client_id)}
                    className="text-red-500 cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No clients found.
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
              {editingClient ? "Edit Client" : "Add Client"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {editingClient && (
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}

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
                  {editingClient ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
