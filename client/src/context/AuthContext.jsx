import { createContext, useContext, useState, useEffect } from "react";
import axios from "../api/axios";
import { socket } from "../socket";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const loadUser = async () => {
    try {
      const res = await axios.get("/auth/me");
      setUser(res.data.user);

      // Register user with socket for real-time updates
      if (res.data && res.data.user && res.data.user.id) {
        socket.emit("register", res.data.user.id);
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
