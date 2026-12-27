import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  ShieldCheck,
  Pencil,
  UserX,
  X,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Mail,
  UserRound,
  LockKeyhole,
  BriefcaseBusiness,
} from "lucide-react";
import api from "@/lib/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  roleId: "",
  isActive: true,
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch employees and roles
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [employeeResponse, roleResponse] = await Promise.all([
        api.get("/admins"),
        api.get("/roles"),
      ]);

      const allAdmins = employeeResponse.data.admins || [];

      // Do not display Super Admin as an employee
      setEmployees(allAdmins.filter((admin) => !admin.isSuperAdmin));
      setRoles(roleResponse.data.roles || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load employee data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Statistics
  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.isActive
  ).length;

  const inactiveEmployees = totalEmployees - activeEmployees;

  // Search and filter
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesSearch =
        employee.name?.toLowerCase().includes(search.toLowerCase()) ||
        employee.email?.toLowerCase().includes(search.toLowerCase()) ||
        employee.role?.name?.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "all" ||
        employee.role?._id === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && employee.isActive) ||
        (statusFilter === "inactive" && !employee.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [employees, search, roleFilter, statusFilter]);


  // Open create modal
  const openCreateModal = () => {
    setEditingEmployee(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (employee) => {
    setEditingEmployee(employee);

    setForm({
      name: employee.name || "",
      email: employee.email || "",
      password: "",
      roleId: employee.role?._id || "",
      isActive: employee.isActive ?? true,
    });

    setError("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    setForm(initialForm);
    setError("");
  };

  // Form input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create or update employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingEmployee) {
        await api.put(`/admins/${editingEmployee._id}`, {
          name: form.name,
          email: form.email,
          roleId: form.roleId,
          isActive: form.isActive,
        });

        setSuccess("Employee updated successfully.");
      } else {
        await api.post("/admins", {
          name: form.name,
          email: form.email,
          password: form.password,
          roleId: form.roleId,
          isActive: form.isActive,
        });

        setSuccess("Employee created successfully.");
      }

      closeModal();
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Deactivate employee
  const handleDeactivate = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${employee.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.put(`/admins/${employee._id}`, {
        isActive: false,
      });

      setSuccess("Employee deactivated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to deactivate employee."
      );
    }
  };

  // Reactivate employee
  const handleReactivate = async (employee) => {
    try {
      setError("");
      setSuccess("");

      await api.put(`/admins/${employee._id}`, {
        isActive: true,
      });

      setSuccess("Employee activated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to activate employee."
      );
    }
  };

  const activeRoles = roles.filter((role) => role.isActive);

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
            <span>Dashboard</span>
            <span>/</span>
            <span>Management</span>
            <span>/</span>
            <span className="text-slate-600">Employees</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Employee Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage employees, assign roles and control access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition"
          >
            <UserPlus size={17} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-100 p-3.5 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="ml-auto hover:text-red-900"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl bg-green-50 border border-green-100 p-3.5 text-sm text-green-700">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button
            onClick={() => setSuccess("")}
            className="ml-auto hover:text-green-900"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Employees"
          value={totalEmployees}
          icon={<Users size={21} />}
          iconBg="bg-slate-100"
          iconColor="text-slate-700"
        />

        <StatCard
          title="Active Employees"
          value={activeEmployees}
          icon={<CheckCircle2 size={21} />}
          iconBg="bg-green-50"
          iconColor="text-green-700"
        />

        <StatCard
          title="Inactive Employees"
          value={inactiveEmployees}
          icon={<UserX size={21} />}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
      </div>

      {/* Employee List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        {/* List Header */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                All Employees
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {filteredEmployees.length} employees found
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-white"
              >
                <option value="all">All Roles</option>
                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.name}
                  </option>
                ))}
              </select>
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-white"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw size={24} className="animate-spin text-amber-600" />
            <p className="text-sm text-slate-500">Loading employees...</p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Users size={26} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-800">
              No employees found
            </h3>

            <p className="text-sm text-slate-400 mt-1">
              Try changing your search or add a new employee.
            </p>
          </div>
        ) : (
          /* Employees Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Employee</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {/* Employee */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-semibold text-sm">
                          {employee.name?.charAt(0)?.toUpperCase() || "E"}
                        </div>

                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-800">
                            {employee.name}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                          <ShieldCheck size={16} className="text-amber-700" />
                        </div>

                        <span>
                          {employee.role?.name || "No role assigned"}
                        </span>
                      </div>
                    </td>

                    {/* Joined */}
                    <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-slate-400" />

                        {employee.createdAt
                          ? new Date(employee.createdAt).toLocaleDateString()
                          : "N/A"}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${employee.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${employee.isActive
                              ? "bg-green-600"
                              : "bg-slate-400"
                            }`}
                        />
                        {employee.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(employee)}
                          title="Edit employee"
                          className="p-2 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition"
                        >
                          <Pencil size={16} />
                        </button>

                        {employee.isActive ? (
                          <button
                            onClick={() => handleDeactivate(employee)}
                            title="Deactivate employee"
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                          >
                            <UserX size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivate(employee)}
                            title="Activate employee"
                            className="p-2 rounded-lg text-slate-500 hover:text-green-700 hover:bg-green-50 transition"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                    <UserPlus size={17} className="text-amber-700" />
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    {editingEmployee ? "Edit Employee" : "Add Employee"}
                  </h2>
                </div>

                <p className="text-sm text-slate-500">
                  {editingEmployee
                    ? "Update employee information and role."
                    : "Create a new employee account."}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition"
              >
                <X size={19} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="p-5 space-y-4 overflow-y-auto"
            >
              {/* Name */}
              <FormField label="Employee Name" icon={<UserRound size={15} />}>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                  required
                  className="form-input"
                />
              </FormField>

              {/* Email */}
              <FormField label="Email Address" icon={<Mail size={15} />}>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  required
                  className="form-input"
                />
              </FormField>

              {/* Password */}
              {!editingEmployee && (
                <FormField label="Password" icon={<LockKeyhole size={15} />}>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                    className="form-input"
                  />
                </FormField>
              )}

              {/* Role */}
              <FormField label="Assign Role" icon={<BriefcaseBusiness size={15} />}>
                <select
                  name="roleId"
                  value={form.roleId}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select a role</option>

                  {roles
                    .filter((role) => role.isActive)
                    .map((role) => (
                      <option key={role._id} value={role._id}>
                        {role.name}
                      </option>
                    ))}
                </select>
              </FormField>

              {activeRoles.length === 0 && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                  No active roles available. Create a role before adding an employee.
                </p>
              )}

              {/* Employee Status */}
              {editingEmployee && (
                <FormField label="Employee Status" icon={<ShieldCheck size={15} />}>
                  <select
                    name="isActive"
                    value={form.isActive ? "true" : "false"}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isActive: e.target.value === "true",
                      }))
                    }
                    className="form-input"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </FormField>
              )}

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || activeRoles.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition inline-flex items-center gap-2"
                >
                  {saving && <RefreshCw size={15} className="animate-spin" />}

                  {saving
                    ? "Saving..."
                    : editingEmployee
                      ? "Save Changes"
                      : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Statistics Card
const StatCard = ({ title, value, icon, iconBg, iconColor }) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-sm text-slate-500">{title}</p>
      <h2 className="text-3xl font-bold text-slate-900 mt-2">
        {value}
      </h2>
    </div>

    <div className={`p-3.5 rounded-xl ${iconBg} ${iconColor}`}>
      {icon}
    </div>
  </div>
);

// Form Field
const FormField = ({ label, icon, children }) => (
  <div>
    <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
      <span className="text-slate-400">{icon}</span>
      {label}
    </label>

    {children}
  </div>
);

export default Employees;