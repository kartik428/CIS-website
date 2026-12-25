
import {
  LayoutDashboard,
  Package,
  Camera,
  Wrench,
  Images,
  MessageSquare,
  Settings,
  LogOut,
  X,
  Tag,
  User,
  Wallet,
  Users,
  ShieldCheck,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    permission: null,
  },
  {
    name: "Packages",
    path: "/dashboard/packages",
    icon: Package,
    permission: "packages.view",
  },
  {
    name: "Category",
    path: "/dashboard/categories",
    icon: Camera,
    permission: "categories.view",
  },
  {
    name: "Sub Categories",
    path: "/dashboard/subcategories",
    icon: Wrench,
    permission: "subcategories.view",
  },
  {
    name: "Brands",
    path: "/dashboard/brands",
    icon: Tag,
    permission: "brands.view",
  },
  {
    name: "Add Products",
    path: "/dashboard/products",
    icon: Images,
    permission: "products.view",
  },
  {
    name: "Bookings",
    path: "/dashboard/bookings",
    icon: Package,
    permission: "bookings.view",
  },
  {
    name: "Finance",
    path: "/dashboard/finance",
    icon: Wallet,
    permission: "finance.view",
  },
  {
    name: "Enquiries",
    path: "/dashboard/enquiries",
    icon: MessageSquare,
    permission: "enquiries.view",
  },
  {
    name: "Users",
    path: "/dashboard/users",
    icon: User,
    permission: "users.view",
  },
  {
    name: "Roles",
    path: "/dashboard/roles",
    icon: ShieldCheck,
    permission: "roles.view",
  },
  {
    name: "Employee Management",
    path: "/dashboard/employees",
    icon: Users,
    superAdminOnly: true,
  },
  {
    name: "Settings",
    path: "/dashboard/settings",
    icon: Settings,
    permission: "settings.view",
  },
];

const Sidebar = ({ open, onClose }) => {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();

  const isSuperAdmin = admin?.isSuperAdmin === true;

  const permissions = admin?.role?.permissions || [];

  const visibleMenuItems = menuItems.filter((item) => {
    if (item.superAdminOnly) {
      return isSuperAdmin;
    }

    if (isSuperAdmin) {
      return true;
    }

    if (!item.permission) {
      return true;
    }

    return permissions.includes(item.permission);
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-70 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2">
              <Camera size={20} />
            </div>
            <span className="font-bold">Camera Admin</span>
          </div>

          <button onClick={onClose} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Management
          </p>

          {visibleMenuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 hover:bg-slate-800"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
