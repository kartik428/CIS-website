
import { useState } from "react";
import { Menu, Bell, UserCircle } from "lucide-react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu size={23} />
            </button>

            <h2 className="font-semibold text-slate-800">
              Admin Panel
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button className="text-slate-500">
              <Bell size={20} />
            </button>

            <div className="flex items-center gap-2">
              <UserCircle size={25} className="text-blue-600" />
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {admin?.name || "Admin"}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
