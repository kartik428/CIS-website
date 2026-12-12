
import { useEffect, useState } from "react";
import api from "../lib/api";

const initialForm = {
  title: "",
  slug: "",
  category: "",
  description: "",
  image: "",
  sortOrder: 0,
  isActive: true,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function Subcategories() {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories and subcategories
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoryRes, subcategoryRes] = await Promise.all([
        api.get("/categories"),
        api.get("/subcategories"),
      ]);

      setCategories(categoryRes.data.categories || []);
      setSubcategories(subcategoryRes.data.subcategories || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Form input handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "title" && !editingId
        ? { slug: createSlug(value) }
        : {}),
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Create or update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder),
      };

      if (editingId) {
        await api.put(`/subcategories/${editingId}`, payload);
        alert("Subcategory updated successfully");
      } else {
        await api.post("/subcategories", payload);
        alert("Subcategory created successfully");
      }

      resetForm();
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong"
      );
    }
  };

  // Edit subcategory
  const handleEdit = (subcategory) => {
    setEditingId(subcategory._id);

    setForm({
      title: subcategory.title || "",
      slug: subcategory.slug || "",
      category: subcategory.category?._id || subcategory.category || "",
      description: subcategory.description || "",
      image: subcategory.image || "",
      sortOrder: subcategory.sortOrder ?? 0,
      isActive: subcategory.isActive ?? true,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete subcategory
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subcategory?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/subcategories/${id}`);
      alert("Subcategory deleted successfully");
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete subcategory"
      );
    }
  };

  // Toggle active status
  const handleToggleStatus = async (subcategory) => {
    try {
      await api.put(`/subcategories/${subcategory._id}`, {
        isActive: !subcategory.isActive,
      });

      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update status"
      );
    }
  };

  // Search
  const filteredSubcategories = subcategories.filter((item) => {
    const categoryName =
      typeof item.category === "object"
        ? item.category?.title
        : "";

    const searchText = search.toLowerCase();

    return (
      item.title?.toLowerCase().includes(searchText) ||
      item.slug?.toLowerCase().includes(searchText) ||
      categoryName?.toLowerCase().includes(searchText)
    );
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredSubcategories.length / pageSize
  );

  const paginatedSubcategories = filteredSubcategories.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, pageSize]);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Subcategories
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage product subcategories under each category.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-slate-800">
          {editingId ? "Edit Subcategory" : "Add New Subcategory"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Subcategory Title *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter subcategory title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Slug *
              </label>
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                required
                placeholder="subcategory-slug"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Parent Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Image URL
              </label>
              <input
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Sort Order
              </label>
              <input
                type="number"
                name="sortOrder"
                value={form.sortOrder}
                onChange={handleChange}
                min="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Status
              </label>
              <label className="flex h-10 items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-blue-600"
                />
                <span className="text-sm text-slate-600">
                  Active
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Enter subcategory description"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId ? "Update Subcategory" : "Add Subcategory"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Listing */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-slate-800">
            All Subcategories ({filteredSubcategories.length})
          </h2>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subcategories..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading subcategories...
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Image</th>
                    <th className="p-3">Subcategory</th>
                    <th className="p-3">Parent Category</th>
                    <th className="p-3">Slug</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedSubcategories.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50">
                      <td className="p-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-10 w-10 rounded-md border object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-400">
                            No img
                          </div>
                        )}
                      </td>

                      <td className="p-3 font-medium text-slate-800">
                        {item.title}
                      </td>

                      <td className="p-3 text-slate-600">
                        {typeof item.category === "object"
                          ? item.category?.title || "—"
                          : "—"}
                      </td>

                      <td className="p-3 text-slate-500">
                        {item.slug}
                      </td>

                      <td className="p-3">
                        <button
                          onClick={() => handleToggleStatus(item)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="p-3">
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleEdit(item)}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item._id)}
                            className="font-medium text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {paginatedSubcategories.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-8 text-center text-slate-500"
                      >
                        No subcategories found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                Show
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="rounded border border-slate-300 px-2 py-1"
                >
                  {[5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                entries
              </div>

              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-slate-600">
                  Page {page} of {Math.max(totalPages, 1)}
                </span>

                <button
                  disabled={page >= totalPages || totalPages === 0}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
