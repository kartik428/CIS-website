
import {
  createContext,
  useContext,
  useState,
} from "react";

import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Restore admin details after page refresh
  const [admin, setAdmin] = useState(() => {
    try {
      const savedAdmin = localStorage.getItem("admin");

      return savedAdmin ? JSON.parse(savedAdmin) : null;
    } catch (error) {
      localStorage.removeItem("admin");
      return null;
    }
  });

  // Restore JWT token
  const [token, setToken] = useState(() => {
    return localStorage.getItem("adminToken") || null;
  });

  // Login Admin or Employee
  const login = async (email, password) => {
    try {
      const response = await api.post("/admin/login", {
        email,
        password,
      });

      const {
        admin: adminData,
        token: newToken,
      } = response.data;

      if (!adminData || !newToken) {
        throw new Error("Invalid login response");
      }

      // Store authentication data
      localStorage.setItem("adminToken", newToken);
      localStorage.setItem(
        "admin",
        JSON.stringify(adminData)
      );

      // Update context
      setAdmin(adminData);
      setToken(newToken);

      return adminData;
    } catch (error) {
      throw error;
    }
  };

  // UPDATE OWN PROFILE
  const updateProfile = async (name) => {
    try {
      const response = await api.patch("/admin/profile", {
        name,
      });

      const updatedAdmin = response.data.admin;

      if (!updatedAdmin) {
        throw new Error("Invalid profile update response");
      }

      // Update localStorage
      localStorage.setItem(
        "admin",
        JSON.stringify(updatedAdmin)
      );

      // Update React context immediately
      setAdmin(updatedAdmin);

      return updatedAdmin;
    } catch (error) {
      throw error;
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");

    setAdmin(null);
    setToken(null);
  };

  // Super Admin check
  const isSuperAdmin = admin?.isSuperAdmin === true;

  // Employee permissions
  const permissions = admin?.role?.permissions || [];

  // Authentication check
  const isAuthenticated = Boolean(admin && token);

  const value = {
    admin,
    token,
    login,
    logout,
    updateProfile,
    isSuperAdmin,
    permissions,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom authentication hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};

export default AuthProvider;
