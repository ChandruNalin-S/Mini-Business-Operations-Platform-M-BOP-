import { useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { config } from "../../utils/constants";

export const useClients = (setClients, setErrorMessage) => {
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await axiosInstance.get("/admin/client/get", config);

        // ✅ Safely check for array
        if (Array.isArray(res.data.clientsData)) {
          setClients(res.data.clientsData);
        } else if (Array.isArray(res.data)) {
          setClients(res.data);
        } else {
          setClients([]);
        }

        setErrorMessage(""); // clear any old error
      } catch (err) {
        console.error("Error fetching clients:", err);
        const backendMsg = err.response?.data?.message;
        if (backendMsg) setErrorMessage(backendMsg);
        else if (err.request)
          setErrorMessage("Server not responding. Please try again later.");
        else setErrorMessage("Something went wrong while loading clients.");
      }
    };

    fetchClients();
  }, [setClients, setErrorMessage]);
};
