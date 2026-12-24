
import { useEffect, useState } from "react";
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

  // Fetch packages from MongoDB through the API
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

  // Add or update package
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

  // Load package into form for editing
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

  // Delete package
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

  // Activate or deactivate package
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

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-7">
      <h1 className="mb-7 text-2xl font-bold text-slate-900">
        Manage Packages
      </h1>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        {/* ADD / EDIT PACKAGE FORM */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingId ? "Edit Package" : "Add New Package"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Package Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter package name"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Package Price (₹)
                </label>
                <input
                  name="price"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Number of Cameras
                </label>
                <input
                  name="cameras"
                  type="number"
                  min="1"
                  value={form.cameras}
                  onChange={handleChange}
                  placeholder="e.g. 4"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Short Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this camera installation package"
                rows="3"
                required
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Package Features
              </label>
              <textarea
                name="features"
                value={form.features}
                onChange={handleChange}
                placeholder={"Enter one feature per line\n4 HD Cameras\nNight Vision\nMobile App Access"}
                rows="4"
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
              <p className="mt-1 text-xs text-slate-500">
                Enter each feature on a new line.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Package Image URL
              </label>
              <input
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Enter image URL"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

         <div className="flex flex-col gap-3">

  <label className="flex items-center gap-2 text-sm text-slate-700">
    <input
      type="checkbox"
      name="isActive"
      checked={form.isActive}
      onChange={handleChange}
      className="h-4 w-4 accent-blue-600"
    />
    Make package active
  </label>

  <label className="flex items-center gap-2 text-sm text-slate-700">
    <input
      type="checkbox"
      name="isPopular"
      checked={form.isPopular}
      onChange={handleChange}
      className="h-4 w-4 accent-blue-600"
    />
    Mark as Popular Choice
  </label>

</div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Package"
                    : "Add Package"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium hover:bg-slate-100"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* LISTED PACKAGES */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Listed Packages
            </h2>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
              {packages.length} Packages
            </span>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading packages...
            </p>
          ) : packages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
              <p className="font-medium text-slate-700">
                No packages added yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add your first package using the form.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="px-3 py-3 font-semibold">Package</th>
                    <th className="px-3 py-3 font-semibold">Cameras</th>
                    <th className="px-3 py-3 font-semibold">Price</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {packages.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-4 font-medium text-slate-900">
                        {item.name}
                      </td>

                      <td className="px-3 py-4">
                        {item.cameras}
                      </td>

                      <td className="px-3 py-4 font-medium">
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-medium ${item.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                            }`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="rounded-md border border-slate-200 px-3 py-1.5 hover:bg-slate-100"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className="rounded-md border border-slate-200 px-3 py-1.5 hover:bg-slate-100"
                          >
                            {item.isActive ? "Disable" : "Enable"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            className="rounded-md bg-red-50 px-3 py-1.5 text-red-600 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
