
import { useState } from "react";
import {
  Menu,
  Bell,
  UserCircle,
  ShieldCheck,
  Camera,
} from "lucide-react";
import { Outlet, Link, useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const { admin } = useAuth();
  const location = useLocation();

  const adminName = admin?.name || "Admin";
  const adminRole = admin?.isSuperAdmin
    ? "Super Administrator"
    : admin?.role?.name || "Administrator";

  const initials = adminName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const isProfilePage = location.pathname === "/dashboard/profile";

  return (
    <div className="min-h-screen bg-[#f8f8f7]">

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />

      {/* Main Application */}
      <div
        className={`min-h-screen transition-all duration-300 ease-in-out ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-[272px]"
        }`}
      >

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm shadow-slate-900/[0.02] backdrop-blur-md sm:px-6 lg:px-8">

          {/* Left Section */}
          <div className="flex min-w-0 items-center gap-3">

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="hidden h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 sm:flex">
                <Camera size={17} />
              </div>

              <div>
                <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  Admin Panel
                </h2>

                <p className="hidden text-[11px] text-slate-400 sm:block">
                  SecureCam Management System
                </p>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3 sm:gap-5">

            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <Bell size={19} strokeWidth={1.8} />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* Admin Profile Link */}
            <Link
              to="/dashboard/profile"
              aria-label="Open my profile"
              aria-current={isProfilePage ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-xl p-1.5 transition sm:gap-3 ${
                isProfilePage
                  ? "bg-amber-50"
                  : "hover:bg-slate-50"
              }`}
            >

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-xs font-bold text-amber-800">
                {initials || <UserCircle size={21} />}
              </div>

              <div className="hidden min-w-0 text-left sm:block">
                <p className="max-w-[150px] truncate text-sm font-semibold text-slate-800">
                  {adminName}
                </p>

                <div className="mt-0.5 flex items-center gap-1">
                  <ShieldCheck
                    size={11}
                    className="text-amber-600"
                  />

                  <p className="max-w-[150px] truncate text-[11px] text-slate-500">
                    {adminRole}
                  </p>
                </div>
              </div>

            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-68px)] p-4 sm:p-5 lg:p-7">
          <div className="mx-auto w-full max-w-[1800px]">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
