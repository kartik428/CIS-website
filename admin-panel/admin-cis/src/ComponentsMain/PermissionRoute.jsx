
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PermissionRoute = ({ permission }) => {
  const { admin, permissions } = useAuth();

  // Super Admin has full access
  if (admin?.isSuperAdmin === true) {
    return <Outlet />;
  }

  // Employee must have the required permission
  if (permissions?.includes(permission)) {
    return <Outlet />;
  }

  return <Navigate to="/dashboard" replace />;
};

export default PermissionRoute;
