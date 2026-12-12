
import { useEffect, useState } from "react";
import api from "../lib/api";

const initialForm = {
  title: "",
  category: "",
  subcategory: "",
  description: "",
  isActive: true,
};

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories, subcategories and brands
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoryRes, subcategoryRes, brandRes] =
        await Promise.all([
          api.get("/categories"),
          api.get("/subcategories"),
          api.get("/brands"),
        ]);

      setCategories(categoryRes.data.categories || []);
      setSubcategories(subcategoryRes.data.subcategories || []);
      setBrands(brandRes.data.brands || []);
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

  // Filter subcategories according to selected category
  const filteredSubcategories = subcategories.filter((item) => {
    const categoryId =
      typeof item.category === "object"
        ? item.category?._id
        : item.category;

    return String(categoryId) === String(form.category);
  });

  // Handle form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "category" ? { subcategory: "" } : {}),
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Create or update brand
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const payload = {
        ...form,
        title: form.title.trim(),
      };

      if (editingId) {
        await api.put(`/brands/${editingId}`, payload);
        alert("Brand updated successfully");
      } else {
        await api.post("/brands", payload);
        alert("Brand created successfully");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong"
      );
    }
  };

  // Edit brand
  const handleEdit = (brand) => {
    setEditingId(brand._id);

    setForm({
      title: brand.title || "",
      category:
        brand.category?._id || brand.category || "",
      subcategory:
        brand.subcategory?._id || brand.subcategory || "",
      description: brand.description || "",
      isActive: brand.isActive ?? true,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete brand
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this brand?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/brands/${id}`);
      alert("Brand deleted successfully");

      if (editingId === id) resetForm();

      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete brand"
      );
    }
  };

  // Toggle active status
  const handleToggleStatus = async (brand) => {
    try {
      await api.put(`/brands/${brand._id}`, {
        isActive: !brand.isActive,
      });

      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update brand status"
      );
    }
  };

  // Search brands
  const filteredBrands = brands.filter((item) => {
    const categoryName =
      typeof item.category === "object"
        ? item.category?.title
        : "";

    const subcategoryName =
      typeof item.subcategory === "object"
        ? item.subcategory?.title
        : "";

    const searchText = search.toLowerCase();

    return (
      item.title?.toLowerCase().includes(searchText) ||
      categoryName?.toLowerCase().includes(searchText) ||
      subcategoryName?.toLowerCase().includes(searchText)
    );
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredBrands.length / pageSize
  );

  const paginatedBrands = filteredBrands.slice(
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
          Brands
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage product brands under each subcategory.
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
          {editingId ? "Edit Brand" : "Add New Brand"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid gap-4 md:grid-cols-2">

            {/* Brand Title */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                Brand Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter brand title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            {/* Category */}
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

            {/* Subcategory */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                Subcategory *
              </label>

              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                required
                disabled={!form.category}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
              >
                <option value="">Select Subcategory</option>

                {filteredSubcategories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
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

          {/* Description */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Enter brand description"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId ? "Update Brand" : "Add Brand"}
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
            All Brands ({filteredBrands.length})
          </h2>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading brands...
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Brand</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Subcategory</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {paginatedBrands.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50">

                      <td className="p-3 font-medium text-slate-800">
                        {item.title}
                      </td>

                      <td className="p-3 text-slate-600">
                        {typeof item.category === "object"
                          ? item.category?.title || "—"
                          : "—"}
                      </td>

                      <td className="p-3 text-slate-600">
                        {typeof item.subcategory === "object"
                          ? item.subcategory?.title || "—"
                          : "—"}
                      </td>

                      <td className="p-3 text-slate-500 max-w-xs">
                        <span className="line-clamp-2">
                          {item.description || "—"}
                        </span>
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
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

                  {paginatedBrands.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-8 text-center text-slate-500"
                      >
                        No brands found.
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
                  onChange={(e) =>
                    setPageSize(Number(e.target.value))
                  }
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
