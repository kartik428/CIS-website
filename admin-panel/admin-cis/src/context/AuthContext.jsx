
import { createContext, useContext, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem("admin");
    return savedAdmin ? JSON.parse(savedAdmin) : null;
  });

  const login = async (email, password) => {
    const response = await api.post("/admin/login", {
      email,
      password,
    });

    const { admin, token } = response.data;

    localStorage.setItem("adminToken", token);
    localStorage.setItem("admin", JSON.stringify(admin));

    setAdmin(admin);

    return admin;
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
