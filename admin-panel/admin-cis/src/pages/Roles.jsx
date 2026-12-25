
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
    name: "Enquiries",
    permissions: [
      { label: "View", value: "enquiries.view" },
      { label: "Create", value: "enquiries.create" },
      { label: "Update", value: "enquiries.update" },
      { label: "Delete", value: "enquiries.delete" },
    ],
  },
  {
    name: "Finance",
    permissions: [
      { label: "View", value: "finance.view" },
      { label: "Create", value: "finance.create" },
      { label: "Update", value: "finance.update" },
      { label: "Delete", value: "finance.delete" },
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
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Role Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create roles and control what employees can access.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus size={18} />
          Create New Role
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Roles" value={roles.length} />
        <StatCard title="Active Roles" value={activeRoles} />
        <StatCard title="Assigned Permissions" value={totalPermissions} />
      </div>

      {/* Role list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">All Roles</h2>
            <p className="text-xs text-gray-500 mt-1">
              Manage employee access levels
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles..."
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {error && !modalOpen && (
          <p className="px-5 pt-4 text-sm text-red-600">{error}</p>
        )}

        {loading ? (
          <div className="py-16 text-center text-gray-500 text-sm">
            Loading roles...
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className="py-16 text-center">
            <ShieldCheck className="mx-auto text-gray-300" size={36} />
            <p className="text-gray-700 font-medium mt-3">No roles found</p>
            <p className="text-gray-400 text-sm mt-1">
              Create a role to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredRoles.map((role) => (
              <div
                key={role._id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <ShieldCheck size={21} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">
                        {role.name}
                      </h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          role.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {role.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {role.description || "No description"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-sm text-gray-500">
                  <span>
                    <strong className="text-gray-800">
                      {role.permissions?.length || 0}
                    </strong>{" "}
                    permissions
                  </span>
                  <span className="hidden sm:inline text-gray-300">|</span>
                  <span>
                    {new Date(role.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(role)}
                    className="flex items-center gap-2 border border-gray-200 hover:bg-gray-50 rounded-lg px-3 py-2 text-sm"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(role)}
                    className="flex items-center gap-2 border border-red-100 text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingRole ? "Edit Role" : "Create New Role"}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Define the role and assign permissions.
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="p-5 sm:p-6 space-y-5">
                {error && (
                  <div className="bg-red-50 text-red-600 rounded-lg px-3 py-2 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role Name *
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="e.g. Sales Executive"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Brief role description"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Permissions
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Select the actions this role is allowed to perform.
                    </p>
                  </div>
                  <span className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full">
                    {form.permissions.length} selected
                  </span>
                </div>

                <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
                  {permissionGroups.map((group) => {
                    const allSelected = group.permissions.every((p) =>
                      form.permissions.includes(p.value)
                    );

                    return (
                      <div key={group.name} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-semibold text-gray-800">
                            {group.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => toggleGroup(group)}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            {allSelected ? "Deselect all" : "Select all"}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {group.permissions.map((permission) => {
                            const checked = form.permissions.includes(
                              permission.value
                            );

                            return (
                              <label
                                key={permission.value}
                                className="flex items-center gap-2 cursor-pointer text-sm text-gray-600"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    togglePermission(permission.value)
                                  }
                                  className="w-4 h-4 accent-blue-600"
                                />
                                {permission.label}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-gray-100 px-5 sm:px-6 py-4 flex justify-end gap-3 bg-gray-50">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-sm font-medium flex items-center gap-2"
                >
                  <Check size={16} />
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

const StatCard = ({ title, value }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500">{title}</p>
      <LockKeyhole size={18} className="text-blue-500" />
    </div>
    <p className="text-2xl font-bold text-gray-900 mt-3">{value}</p>
  </div>
);

export default Roles;
