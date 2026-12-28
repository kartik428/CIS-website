
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Package,
  Layers,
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
  ChevronDown,
  CalendarCheck,
  FolderTree,
  Menu,
  Star,
  CalendarDays,
} from "lucide-react";

import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menuGroups = [
  {
    title: "Overview",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        permission: null,
      },
    ],
  },

  {
    title: "Management",
    items: [
      {
        name: "Catalogue",
        icon: Package,
        permission: "packages.view",
        children: [
          {
            name: "Packages",
            path: "/dashboard/packages",
            permission: "packages.view",
          },
          {
            name: "Categories",
            path: "/dashboard/categories",
            permission: "categories.view",
          },
          {
            name: "Sub Categories",
            path: "/dashboard/subcategories",
            permission: "subcategories.view",
          },
          {
            name: "Brands",
            path: "/dashboard/brands",
            permission: "brands.view",
          },
          {
            name: "Products",
            path: "/dashboard/products",
            permission: "products.view",
          },
        ],
      },
      {
        name: "Bookings",
        path: "/dashboard/bookings",
        icon: CalendarCheck,
        permission: "bookings.view",
      },
      {
        name: "Enquiries",
        path: "/dashboard/enquiries",
        icon: MessageSquare,
        permission: "enquiries.view",
      },
      {
        name: "Finance",
        icon: Wallet,
        permission: "finance.view",
        children: [
          {
            name: "Overview",
            path: "/dashboard/finance",
            permission: "finance.view",
          },
          {
            name: "Payment History",
            path: "/dashboard/finance/payments",
            permission: "finance.view",
          },
        ],
      },
    ],
  },

  {
    title: "Administration",
    items: [
      {
        name: "Access Control",
        icon: ShieldCheck,
        permission: "users.view",
        children: [
          {
            name: "Users",
            path: "/dashboard/users",
            permission: "users.view",
          },
          {
            name: "Roles & Permissions",
            path: "/dashboard/roles",
            permission: "roles.view",
          },
          {
            name: "Employees",
            path: "/dashboard/employees",
            permission: "employees.view",
          },
        ],
      },
      {
        name: "Leave Management",
        icon: CalendarDays,
        permission: "leaves.view",
        children: [
          {
            name: "All Leave Requests",
            path: "/dashboard/leaves",
            permission: "leaves.view_all",
          },
          {
            name: "My Leaves",
            path: "/dashboard/leaves/my-leaves",
            permission: "leaves.view",
          },
        ],
      },
    ],
  },

  {
    title: "Customer Feedback",
    items: [
      {
        name: "Reviews",
        path: "/dashboard/reviews",
        icon: Star,
        permission: "reviews.view",
      },
    ],
  },

  {
    title: "System",
    items: [
      {
        name: "Settings",
        path: "/dashboard/settings",
        icon: Settings,
        permission: "settings.view",
      },
    ],
  },
];

const Sidebar = ({ open, onClose, collapsed, onToggleCollapse }) => {
  const { logout, admin } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const isSuperAdmin = admin?.isSuperAdmin === true;
  const permissions = admin?.role?.permissions || [];

  // Check permission access
  const hasAccess = (item) => {
    if (item.superAdminOnly) return isSuperAdmin;

    if (isSuperAdmin) return true;

    if (!item.permission) return true;

    return permissions.includes(item.permission);
  };

  // Filter modules and submodules based on permissions
  const visibleGroups = menuGroups
    .map((group) => ({
      ...group,
      items: (group.items || [])
        .filter(hasAccess)
        .map((item) => ({
          ...item,
          children: Array.isArray(item.children)
            ? item.children.filter(hasAccess)
            : undefined,
        }))
        .filter(
          (item) =>
            !Array.isArray(item.children) || item.children.length > 0
        ),
    }))
    .filter((group) => group.items.length > 0);

  // Check whether a module has an active child route
  const isChildActive = (item) => {
    if (!item || !Array.isArray(item.children)) {
      return false;
    }

    return item.children.some(
      (child) => location.pathname === child.path
    );
  };

  // Automatically expand the active module
  const [expandedMenus, setExpandedMenus] = useState(() =>
    menuGroups
      .flatMap((group) => group.items || [])
      .filter((item) => isChildActive(item))
      .map((item) => item.name)
  );

  useEffect(() => {
    const activeParentNames = menuGroups
      .flatMap((group) => group.items || [])
      .filter((item) => isChildActive(item))
      .map((item) => item.name);

    if (activeParentNames.length > 0) {
      setExpandedMenus((prev) =>
        Array.from(new Set([...prev, ...activeParentNames]))
      );
    }
  }, [location.pathname]);

  // Toggle collapsible module
  const toggleMenu = (name) => {
    setExpandedMenus((prev) =>
      prev.includes(name)
        ? prev.filter((item) => item !== name)
        : [...prev, name]
    );
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/[0.06] bg-[#0B1120] text-slate-200 shadow-2xl shadow-black/40 transition-all duration-300 ease-in-out ${
          collapsed ? "w-[76px]" : "w-[272px]"
        } ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-[74px] shrink-0 items-center border-b border-white/[0.06] ${
            collapsed ? "justify-center px-2" : "justify-between px-5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            {!collapsed && (
              <div className="min-w-0">
                <h1 className="text-[15px] font-bold tracking-tight text-white">
                  Secure<span className="text-amber-400">Cam</span>
                </h1>

                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Admin Suite
                </p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}

          {/* Desktop Collapse Toggle */}
          <div
            className={`hidden shrink-0 py-3 lg:flex ${
              collapsed ? "justify-center" : "justify-end px-0"
            }`}
          >
            <button
              onClick={onToggleCollapse}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400 transition-all hover:bg-white/[0.08] hover:text-amber-400"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav
          className={`flex-1 space-y-6 overflow-y-auto py-5 [scrollbar-color:rgba(148,163,184,0.2)_transparent] [scrollbar-width:thin] ${
            collapsed ? "px-2" : "px-3"
          }`}
        >
          {visibleGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {group.title}
                </p>
              )}

              {collapsed && (
                <div className="mx-auto mb-3 h-px w-8 bg-white/10" />
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const hasChildren = Boolean(item.children?.length);

                  const expanded = expandedMenus.includes(item.name);

                  const childActive = isChildActive(item);

                  // Collapsible Modules
                  if (hasChildren) {
                    return (
                      <div key={item.name}>
                        <button
                          onClick={() => {
                            if (collapsed) {
                              onToggleCollapse();

                              setExpandedMenus((prev) =>
                                prev.includes(item.name)
                                  ? prev
                                  : [...prev, item.name]
                              );
                            } else {
                              toggleMenu(item.name);
                            }
                          }}
                          title={collapsed ? item.name : undefined}
                          className={`group flex w-full items-center rounded-xl py-2.5 text-[13px] font-medium transition-all duration-150 ${
                            collapsed
                              ? "justify-center px-0"
                              : "gap-3 px-3 text-left"
                          } ${
                            childActive
                              ? "bg-white/[0.04] text-amber-400"
                              : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                          }`}
                        >
                          <Icon
                            size={18}
                            className={`shrink-0 ${
                              childActive
                                ? "text-amber-400"
                                : "text-slate-500 group-hover:text-slate-200"
                            }`}
                          />

                          {!collapsed && (
                            <>
                              <span className="flex-1 truncate">
                                {item.name}
                              </span>

                              <ChevronDown
                                size={15}
                                className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                                  expanded
                                    ? "rotate-180 text-slate-300"
                                    : ""
                                }`}
                              />
                            </>
                          )}
                        </button>

                        {/* Submodules */}
                        {!collapsed && expanded && (
                          <div className="ml-[21px] mt-1 space-y-0.5 border-l border-white/[0.08] pl-3">
                            {item.children.map((child) => (
                              <NavLink
                                key={child.path}
                                to={child.path}
                                end
                                onClick={onClose}
                                className={({ isActive }) =>
                                  `group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-all duration-150 ${
                                    isActive
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                  }`
                                }
                              >
                                {({ isActive }) => (
                                  <>
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${
                                        isActive
                                          ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                                          : "bg-slate-600"
                                      }`}
                                    />

                                    <span className="truncate">
                                      {child.name}
                                    </span>
                                  </>
                                )}
                              </NavLink>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // Normal Navigation Links
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/dashboard"}
                      onClick={onClose}
                      title={collapsed ? item.name : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center rounded-xl py-2.5 text-[13px] font-medium transition-all duration-150 ${
                          collapsed
                            ? "justify-center px-0"
                            : "gap-3 px-3"
                        } ${
                          isActive
                            ? "bg-amber-500/10 text-amber-400"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
                          )}

                          <Icon
                            size={18}
                            className={`shrink-0 ${
                              isActive
                                ? "text-amber-400"
                                : "text-slate-500 group-hover:text-slate-200"
                            }`}
                          />

                          {!collapsed && (
                            <span className="truncate">{item.name}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Profile & Logout */}
        <div
          className={`shrink-0 border-t border-white/[0.06] bg-white/[0.015] ${
            collapsed ? "p-2" : "p-3.5"
          }`}
        >
          <div
            className={`flex items-center rounded-xl border border-white/[0.06] bg-white/[0.03] ${
              collapsed
                ? "flex-col gap-3 p-2"
                : "gap-3 p-2.5"
            }`}
          >
            <div
              title={collapsed ? admin?.name || "Administrator" : undefined}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-500/5 text-sm font-bold text-amber-400 ring-1 ring-amber-500/25"
            >
              {admin?.name?.charAt(0)?.toUpperCase() || "A"}

              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1120] bg-emerald-400" />
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-tight text-slate-100">
                  {admin?.name || "Administrator"}
                </p>

                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {isSuperAdmin
                    ? "Super Admin"
                    : admin?.role?.name || "Employee"}
                </p>
              </div>
            )}

            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Logout"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
