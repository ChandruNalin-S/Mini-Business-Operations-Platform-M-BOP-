import { createContext, useState, useContext, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      // 1️⃣ Try with access token
      const res = await axiosInstance.get("/auth/isAuth");
      if (res.status === 200 || res.status === 202) {
        setUser(res.data.userData);
        return;
      }
    } catch (err) {
      console.warn("Access token might be expired:", err?.response?.status);
      
      // 2️⃣ If access token expired, try refresh
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        try {
          const refreshRes = await axiosInstance.get("/auth/refresh");

          if (refreshRes.status === 200) {
            console.log("Access token refreshed ✅");
            // 3️⃣ Retry auth check after refreshing
            const retryRes = await axiosInstance.get("/auth/isAuth");
            if (retryRes.status === 200 || retryRes.status === 202) {
              setUser(retryRes.data.userData);
              return;
            }
          }
        } catch (refreshErr) {
          console.error("Refresh failed:", refreshErr);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth(); // check auth when app starts
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
