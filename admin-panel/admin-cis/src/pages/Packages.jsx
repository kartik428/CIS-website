
import { useEffect, useState } from "react";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Star,
  Camera,
  IndianRupee,
  X,
  Save,
  RotateCcw,
  Layers3,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import api from "../lib/api";

const initialForm = {
  name: "",
  description: "",
  price: "",
  cameras: "",
  features: "",
  image: "",
  isActive: true,
  isPopular: false,
};

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await api.get("/packages");
      setPackages(response.data.packages || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load packages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const packageData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        cameras: Number(form.cameras),
        features: form.features
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        image: form.image.trim(),
        isActive: form.isActive,
        isPopular: form.isPopular,
      };

      if (editingId) {
        await api.put(`/packages/${editingId}`, packageData);
        setSuccess("Package updated successfully!");
      } else {
        await api.post("/packages", packageData);
        setSuccess("Package created successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchPackages();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      name: item.name || "",
      description: item.description || "",
      price: String(item.price ?? ""),
      cameras: String(item.cameras ?? ""),
      features: (item.features || []).join("\n"),
      image: item.image || "",
      isActive: item.isActive ?? true,
      isPopular: item.isPopular ?? false,
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this package?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/packages/${id}`);
      setSuccess("Package deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      await fetchPackages();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete package");
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      await api.put(`/packages/${item._id}`, {
        isActive: !item.isActive,
      });

      setSuccess("Package status updated!");
      await fetchPackages();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  const activeCount = packages.filter((item) => item.isActive).length;
  const inactiveCount = packages.length - activeCount;
  const popularCount = packages.filter((item) => item.isPopular).length;

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <Package size={15} />
            <span>Catalogue</span>
            <span>/</span>
            <span className="text-slate-800">Packages</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Package Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Create, organize and manage your CCTV installation packages.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPackages}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Packages
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <XCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError("")} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Packages"
          value={packages.length}
          icon={<Layers3 size={20} />}
          description="All created packages"
        />

        <StatCard
          title="Active Packages"
          value={activeCount}
          icon={<CheckCircle2 size={20} />}
          description="Available to customers"
          accent="green"
        />

        <StatCard
          title="Inactive Packages"
          value={inactiveCount}
          icon={<XCircle size={20} />}
          description="Currently disabled"
          accent="red"
        />

        <StatCard
          title="Popular Packages"
          value={popularCount}
          icon={<Star size={20} />}
          description="Marked as popular"
          accent="amber"
        />
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[0.85fr_1.5fr] gap-6 items-start">

        {/* Package Form */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
                  {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                </div>
                <h2 className="font-semibold text-slate-900">
                  {editingId ? "Edit Package" : "Create Package"}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {editingId
                  ? "Update your package information."
                  : "Add a new installation package."}
              </p>
            </div>

            {editingId && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                Editing
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-5">

            <FormField label="Package Name">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Home Security Package"
                required
                className="form-control"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Price (₹)">
                <div className="relative">
                  <IndianRupee
                    size={15}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    name="price"
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="5000"
                    required
                    className="form-control pl-9"
                  />
                </div>
              </FormField>

              <FormField label="Cameras">
                <div className="relative">
                  <Camera
                    size={16}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    name="cameras"
                    type="number"
                    min="1"
                    value={form.cameras}
                    onChange={handleChange}
                    placeholder="4"
                    required
                    className="form-control pl-9"
                  />
                </div>
              </FormField>
            </div>

            <FormField label="Description">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this camera installation package..."
                rows={3}
                required
                className="form-control resize-y"
              />
            </FormField>

            <FormField label="Package Features">
              <textarea
                name="features"
                value={form.features}
                onChange={handleChange}
                placeholder={"4 HD Cameras\nNight Vision\nMobile App Access"}
                rows={4}
                className="form-control resize-y"
              />
              <p className="text-xs text-slate-400 mt-1.5">
                Enter each feature on a separate line.
              </p>
            </FormField>

            <FormField label="Image URL">
              <div className="relative">
                <ImageIcon
                  size={16}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
                <input
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="form-control pl-9"
                />
              </div>
            </FormField>

            {/* Preview */}
            {form.image.trim() && (
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Image Preview
                </p>
                <img
                  src={form.image}
                  alt="Package preview"
                  className="h-36 w-full rounded-lg object-cover bg-slate-100"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* Options */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Package Settings
              </p>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Active Package
                  </p>
                  <p className="text-xs text-slate-500">
                    Make this package available to customers.
                  </p>
                </div>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-amber-600"
                />
              </label>

              <div className="border-t border-slate-200" />

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Star size={17} className="text-amber-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Popular Choice
                    </p>
                    <p className="text-xs text-slate-500">
                      Highlight this package to customers.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  name="isPopular"
                  checked={form.isPopular}
                  onChange={handleChange}
                  className="h-4 w-4 accent-amber-600"
                />
              </label>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50 transition"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Package"
                    : "Create Package"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw size={15} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Package List */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-900">
                Listed Packages
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage your available installation plans.
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {packages.length} Total
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw size={24} className="mx-auto animate-spin text-slate-400" />
              <p className="text-sm text-slate-500 mt-3">Loading packages...</p>
            </div>
          ) : packages.length === 0 ? (
            <div className="py-16 text-center px-5">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Package size={26} />
              </div>
              <h3 className="font-semibold text-slate-800">
                No packages yet
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Create your first CCTV installation package.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Package</th>
                    <th className="px-4 py-4 font-semibold">Details</th>
                    <th className="px-4 py-4 font-semibold">Price</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {packages.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-400">
                                <Package size={20} />
                              </div>
                            )}
                          </div>

                          <div className="max-w-[170px]">
                            <p className="font-semibold text-slate-800 line-clamp-1">
                              {item.name}
                            </p>

                            {item.isPopular && (
                              <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-amber-700">
                                <Star size={11} fill="currentColor" />
                                Popular Choice
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Camera size={15} className="text-slate-400" />
                          {item.cameras} Cameras
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-900 whitespace-nowrap">
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            item.isActive ? "bg-green-500" : "bg-slate-400"
                          }`} />
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit package"
                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 transition"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            title={item.isActive ? "Disable package" : "Enable package"}
                            className={`rounded-lg p-2 transition ${
                              item.isActive
                                ? "text-slate-500 hover:bg-orange-50 hover:text-orange-700"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                          >
                            {item.isActive
                              ? <XCircle size={17} />
                              : <CheckCircle2 size={17} />}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            title="Delete package"
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && packages.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
              <p className="text-xs text-slate-500">
                Showing {packages.length} package{packages.length !== 1 ? "s" : ""}
              </p>
            </div>
          )}
        </section>
      </div>

      <style>{`
        .form-control {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 13px;
          color: #1e293b;
          background: white;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-control:focus {
          border-color: #d6a94a;
          box-shadow: 0 0 0 3px rgba(214,169,74,0.13);
        }
        .form-control::placeholder {
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
}

const StatCard = ({ title, value, icon, description, accent = "slate" }) => {
  const styles = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${styles[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const FormField = ({ label, children }) => (
  <div>
    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
      {label}
    </label>
    {children}
  </div>
);
