import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../api/axios";

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const res = await API.get("/verify-auth");
        setUser(res.data.user);
      } catch {
        setUser(null);
      }

      setLoading(false);
    };

    verifyUser();
  }, []);

  if (loading) return <h2>Loading...</h2>;

  return user ? children : <Navigate to="/login" />;
}
