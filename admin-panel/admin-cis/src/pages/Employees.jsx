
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
  Mail,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "@/lib/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  roleId: "",
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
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
      setEmployees(
        allAdmins.filter((admin) => !admin.isSuperAdmin)
      );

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

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && employee.isActive) ||
        (statusFilter === "inactive" && !employee.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, statusFilter]);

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
        });

        setSuccess("Employee updated successfully.");
      } else {
        await api.post("/admins", {
          name: form.name,
          email: form.email,
          password: form.password,
          roleId: form.roleId,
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

      await api.delete(`/admins/${employee._id}`);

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

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Employee Management
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage employees, assign roles and control access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <UserPlus size={17} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-100 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-100 p-3 text-sm text-green-700">
          <CheckCircle2 size={17} />
          {success}
          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <StatCard
          title="Total Employees"
          value={totalEmployees}
          icon={<Users size={22} />}
          color="blue"
        />

        <StatCard
          title="Active Employees"
          value={activeEmployees}
          icon={<CheckCircle2 size={22} />}
          color="green"
        />

        <StatCard
          title="Inactive Employees"
          value={inactiveEmployees}
          icon={<UserX size={22} />}
          color="orange"
        />

      </div>

      {/* Employee List */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">

        {/* Table Header */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                All Employees
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {filteredEmployees.length} employees found
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">

              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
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
          <div className="py-16 text-center text-gray-500">
            Loading employees...
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={35} className="mx-auto text-gray-300 mb-3" />

            <h3 className="font-semibold text-gray-700">
              No employees found
            </h3>

            <p className="text-sm text-gray-400 mt-1">
              Try changing your search or add a new employee.
            </p>
          </div>
        ) : (

          /* Employees Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="hover:bg-gray-50 transition-colors"
                  >

                    {/* Employee */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                          {employee.name?.charAt(0)?.toUpperCase() || "E"}
                        </div>

                        <div>
                          <p className="font-medium text-gray-800">
                            {employee.name}
                          </p>

                          <p className="text-sm text-gray-500">
                            {employee.email}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <ShieldCheck size={16} className="text-purple-500" />

                        {employee.role?.name || "No role assigned"}
                      </div>
                    </td>

                    {/* Joined */}
                    <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />

                        {employee.createdAt
                          ? new Date(employee.createdAt).toLocaleDateString()
                          : "N/A"}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                          employee.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {employee.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          onClick={() => openEditModal(employee)}
                          title="Edit employee"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        {employee.isActive ? (
                          <button
                            onClick={() => handleDeactivate(employee)}
                            title="Deactivate employee"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <UserX size={17} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivate(employee)}
                            title="Activate employee"
                            className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                          >
                            <CheckCircle2 size={17} />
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
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingEmployee ? "Edit Employee" : "Add Employee"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {editingEmployee
                    ? "Update employee information and role."
                    : "Create a new employee account."}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={20} />
              </button>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">

              {/* Name */}
              <FormField label="Employee Name">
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
              <FormField label="Email Address">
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
                <FormField label="Password">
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
              <FormField label="Assign Role">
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

              {roles.filter((role) => role.isActive).length === 0 && (
                <p className="text-xs text-red-500">
                  No active roles available. Create a role before adding an employee.
                </p>
              )}

              {/* Error */}
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || roles.filter((role) => role.isActive).length === 0}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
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
const StatCard = ({ title, value, icon, color }) => {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center justify-between">

      <div>
        <p className="text-sm text-gray-500">{title}</p>

        <h2 className="text-3xl font-bold text-gray-900 mt-2">
          {value}
        </h2>
      </div>

      <div className={`p-3 rounded-xl ${styles[color]}`}>
        {icon}
      </div>

    </div>
  );
};


// Form Field
const FormField = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>

    {children}
  </div>
);

export default Employees;
