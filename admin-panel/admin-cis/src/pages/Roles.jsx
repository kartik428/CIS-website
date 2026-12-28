import { useEffect, useState } from "react";
import {
  Plus,
  ShieldCheck,
  Pencil,
  Trash2,
  X,
  Search,
  Check,
  LockKeyhole,
  RefreshCw,
  Users,
  KeyRound,
  CalendarDays,
} from "lucide-react";
import api from "../lib/api";


const permissionGroups = [
  {
    name: "Dashboard",
    permissions: [{ label: "View", value: "dashboard.view" }],
  },
  {
    name: "Packages",
    permissions: [
      { label: "View", value: "packages.view" },
      { label: "Create", value: "packages.create" },
      { label: "Update", value: "packages.update" },
      { label: "Delete", value: "packages.delete" },
    ],
  },
  {
    name: "Products",
    permissions: [
      { label: "View", value: "products.view" },
      { label: "Create", value: "products.create" },
      { label: "Update", value: "products.update" },
      { label: "Delete", value: "products.delete" },
    ],
  },
  {
    name: "Categories",
    permissions: [
      { label: "View", value: "categories.view" },
      { label: "Create", value: "categories.create" },
      { label: "Update", value: "categories.update" },
      { label: "Delete", value: "categories.delete" },
    ],
  },
  {
    name: "Subcategories",
    permissions: [
      { label: "View", value: "subcategories.view" },
      { label: "Create", value: "subcategories.create" },
      { label: "Update", value: "subcategories.update" },
      { label: "Delete", value: "subcategories.delete" },
    ],
  },
  {
    name: "Brands",
    permissions: [
      { label: "View", value: "brands.view" },
      { label: "Create", value: "brands.create" },
      { label: "Update", value: "brands.update" },
      { label: "Delete", value: "brands.delete" },
    ],
  },
  {
    name: "Bookings",
    permissions: [
      { label: "View", value: "bookings.view" },
      { label: "Create", value: "bookings.create" },
      { label: "Update", value: "bookings.update" },
      { label: "Delete", value: "bookings.delete" },
    ],
  },
  {
    name: "Installations",
    permissions: [
      { label: "View", value: "installations.view" },
      { label: "Create", value: "installations.create" },
      { label: "Update", value: "installations.update" },
      { label: "Delete", value: "installations.delete" },
      { label: "Assign Technician", value: "installations.assign" },
      { label: "Update Status", value: "installations.status" },
    ],
  },
  {
    name: "Enquiries",
    permissions: [
      { label: "View", value: "enquiries.view" },
      { label: "Create", value: "enquiries.create" },
      { label: "Update", value: "enquiries.update" },
      { label: "Delete", value: "enquiries.delete" },
    ],
  },
  {
    name: "CRM",
    permissions: [
      { label: "View Customers", value: "crm.customers.view" },
      { label: "Create Customers", value: "crm.customers.create" },
      { label: "Update Customers", value: "crm.customers.update" },
      { label: "Delete Customers", value: "crm.customers.delete" },
      { label: "View Follow-ups", value: "crm.followups.view" },
      { label: "Create Follow-ups", value: "crm.followups.create" },
      { label: "Update Follow-ups", value: "crm.followups.update" },
    ],
  },
  {
    name: "Finance",
    permissions: [
      { label: "View Overview", value: "finance.view" },
      { label: "View Transactions", value: "finance.transactions.view" },
      { label: "Manage Transactions", value: "finance.transactions.manage" },
      { label: "View Expenses", value: "finance.expenses.view" },
      { label: "Manage Expenses", value: "finance.expenses.manage" },
      { label: "View Reports", value: "finance.reports.view" },
    ],
  },
  {
    name: "Reviews",
    permissions: [
      { label: "View Reviews", value: "reviews.view" },
      { label: "Approve / Reject", value: "reviews.update" },
      { label: "Delete Reviews", value: "reviews.delete" },
    ],
  },
  {
    name: "Employees",
    permissions: [
      { label: "View", value: "employees.view" },
      { label: "Create", value: "employees.create" },
      { label: "Update", value: "employees.update" },
      { label: "Delete", value: "employees.delete" },
    ],
  },
  {
    name: "Attendance",
    permissions: [
      { label: "View", value: "attendance.view" },
      { label: "Mark Attendance", value: "attendance.create" },
      { label: "Update Attendance", value: "attendance.update" },
      { label: "Delete Attendance", value: "attendance.delete" },
    ],
  },
  {
    name: "Leave Management",
    permissions: [
      { label: "View My Leaves", value: "leaves.view" },
      { label: "View All Requests", value: "leaves.view_all" },
      { label: "Apply for Leave", value: "leaves.create" },
      { label: "Update Request", value: "leaves.update" },
      { label: "Delete Request", value: "leaves.delete" },
      { label: "Approve Leave", value: "leaves.approve" },
      { label: "Reject Leave", value: "leaves.reject" },
    ],
  },
  {
    name: "Payroll",
    permissions: [
      { label: "View", value: "payroll.view" },
      { label: "Create Salary", value: "payroll.create" },
      { label: "Update Salary", value: "payroll.update" },
      { label: "Delete Salary", value: "payroll.delete" },
      { label: "Process Payroll", value: "payroll.process" },
    ],
  },
  {
    name: "Services",
    permissions: [
      { label: "View", value: "services.view" },
      { label: "Create", value: "services.create" },
      { label: "Update", value: "services.update" },
      { label: "Delete", value: "services.delete" },
    ],
  },
  {
    name: "Gallery",
    permissions: [
      { label: "View", value: "gallery.view" },
      { label: "Create", value: "gallery.create" },
      { label: "Update", value: "gallery.update" },
      { label: "Delete", value: "gallery.delete" },
    ],
  },
  {
    name: "Content",
    permissions: [
      { label: "View", value: "content.view" },
      { label: "Create", value: "content.create" },
      { label: "Update", value: "content.update" },
      { label: "Delete", value: "content.delete" },
    ],
  },
  {
    name: "Reports",
    permissions: [
      { label: "View Business Reports", value: "reports.view" },
      { label: "Export Reports", value: "reports.export" },
    ],
  },
  {
    name: "Settings",
    permissions: [{ label: "View", value: "settings.view" }],
  },
  {
    name: "Users",
    permissions: [
      { label: "View", value: "users.view" },
      { label: "Create", value: "users.create" },
      { label: "Update", value: "users.update" },
      { label: "Delete", value: "users.delete" },
    ],
  },
  {
    name: "Roles",
    permissions: [
      { label: "View", value: "roles.view" },
      { label: "Create", value: "roles.create" },
      { label: "Update", value: "roles.update" },
      { label: "Delete", value: "roles.delete" },
    ],
  },
];


const emptyForm = {
  name: "",
  description: "",
  permissions: [],
};

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/roles");
      setRoles(data.roles || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const openCreateModal = () => {
    setEditingRole(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (role) => {
    setEditingRole(role);
    setForm({
      name: role.name || "",
      description: role.description || "",
      permissions: role.permissions || [],
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRole(null);
    setForm(emptyForm);
    setError("");
  };

  const togglePermission = (permission) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((item) => item !== permission)
        : [...prev.permissions, permission],
    }));
  };

  const toggleGroup = (group) => {
    const groupPermissions = group.permissions.map((p) => p.value);
    const allSelected = groupPermissions.every((p) =>
      form.permissions.includes(p)
    );

    setForm((prev) => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter((p) => !groupPermissions.includes(p))
        : [...new Set([...prev.permissions, ...groupPermissions])],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a role name");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        permissions: form.permissions,
      };

      if (editingRole) {
        await api.put(`/roles/${editingRole._id}`, payload);
      } else {
        await api.post("/roles", payload);
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingRole(null);
      await fetchRoles();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (role) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${role.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/roles/${role._id}`);
      await fetchRoles();
    } catch (err) {
      window.alert(err.response?.data?.message || "Failed to delete role");
    }
  };

  const filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeRoles = roles.filter((role) => role.isActive).length;

  const totalPermissions = roles.reduce(
    (total, role) => total + (role.permissions?.length || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-600">Role Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Role Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create roles and control what employees can access.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Create New Role
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Roles"
          value={roles.length}
          icon={ShieldCheck}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />

        <StatCard
          title="Active Roles"
          value={activeRoles}
          icon={Users}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />

        <StatCard
          title="Assigned Permissions"
          value={totalPermissions}
          icon={LockKeyhole}
          iconBg="bg-slate-100"
          iconColor="text-slate-600"
        />
      </div>

      {/* Role List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">All Roles</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage employee access levels and permissions.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>
        </div>

        {error && !modalOpen && (
          <div className="mx-5 mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-slate-500"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading roles...
              </p>
            </div>
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <ShieldCheck size={28} className="text-slate-400" />
            </div>

            <p className="mt-4 font-semibold text-slate-800">
              No roles found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try searching with another role name."
                : "Create a role to get started."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredRoles.map((role) => (
              <div
                key={role._id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-50/50 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <ShieldCheck size={22} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {role.name}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${role.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-500"
                          }`}
                      >
                        {role.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {role.description || "No description"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-2">
                    <KeyRound size={15} className="text-slate-400" />
                    <strong className="text-slate-800">
                      {role.permissions?.length || 0}
                    </strong>
                    permissions
                  </span>

                  <span className="hidden text-slate-300 sm:inline">|</span>

                  <span className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-slate-400" />
                    {role.createdAt
                      ? new Date(role.createdAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(role)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(role)}
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredRoles.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {filteredRoles.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {roles.length}
              </span>{" "}
              roles
            </p>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-2.5">
                  <ShieldCheck size={20} className="text-amber-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingRole ? "Edit Role" : "Create New Role"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Define the role and assign permissions.
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
              <div className="space-y-6 p-5 sm:p-6">
                {error && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => setError("")}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                {/* Role Information */}
                <div>
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      Role Information
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Enter the basic details for this role.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Role Name *
                      </label>

                      <input
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="e.g. Sales Executive"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Description
                      </label>

                      <input
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        placeholder="Brief role description"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Permissions Heading */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Permissions
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Select the actions this role is allowed to perform.
                    </p>
                  </div>

                  <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                    <Check size={13} />
                    {form.permissions.length} selected
                  </span>
                </div>

                {/* Permission Groups */}
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  {permissionGroups.map((group, index) => {
                    const allSelected = group.permissions.every((p) =>
                      form.permissions.includes(p.value)
                    );

                    return (
                      <div
                        key={group.name}
                        className={`p-4 sm:p-5 ${index !== permissionGroups.length - 1
                          ? "border-b border-slate-100"
                          : ""
                          }`}
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-slate-100 p-1.5">
                              <LockKeyhole
                                size={14}
                                className="text-slate-600"
                              />
                            </div>

                            <h4 className="text-sm font-bold text-slate-800">
                              {group.name}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleGroup(group)}
                            className="text-xs font-semibold text-amber-700 transition hover:text-amber-800"
                          >
                            {allSelected ? "Deselect all" : "Select all"}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {group.permissions.map((permission) => {
                            const checked = form.permissions.includes(
                              permission.value
                            );

                            return (
                              <label
                                key={permission.value}
                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition ${checked
                                  ? "border-amber-200 bg-amber-50/70 text-amber-800"
                                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                  }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    togglePermission(permission.value)
                                  }
                                  className="h-4 w-4 rounded accent-amber-600"
                                />

                                <span className="font-medium">
                                  {permission.label}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingRole
                      ? "Save Changes"
                      : "Create Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({
  title,
  value,
  icon: Icon,
  iconBg,
  iconColor,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <div className={`rounded-xl p-2.5 ${iconBg}`}>
        <Icon size={19} className={iconColor} />
      </div>
    </div>

    <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

export default Roles;