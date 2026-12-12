
import { useEffect, useMemo, useState } from "react";
import api from "../lib/api";

const initialForm = {
  title: "",
  slug: "",
  metaTitle: "",
  metaKeywords: "",
  metaDescription: "",
  image: "",
  sortOrder: 0,
  isActive: true,
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get("/categories");
      setCategories(response.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Generate URL slug
  const generateSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "title" && !editingId
        ? { slug: generateSlug(value) }
        : {}),
    }));
  };

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const categoryData = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim(),
        metaKeywords: form.metaKeywords,
        sortOrder: Number(form.sortOrder),
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, categoryData);
        setSuccess("Category updated successfully!");
      } else {
        await api.post("/categories", categoryData);
        setSuccess("Category added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Edit category
  const handleEdit = (category) => {
    setEditingId(category._id);

    setForm({
      title: category.title || "",
      slug: category.slug || "",
      metaTitle: category.metaTitle || "",
      metaKeywords: Array.isArray(category.metaKeywords)
        ? category.metaKeywords.join(", ")
        : category.metaKeywords || "",
      metaDescription: category.metaDescription || "",
      image: category.image || "",
      sortOrder: category.sortOrder ?? 0,
      isActive: category.isActive ?? true,
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete category
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);
      setSuccess("Category deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category");
    }
  };

  // Enable / Disable category
  const handleToggleStatus = async (category) => {
    try {
      await api.put(`/categories/${category._id}`, {
        isActive: !category.isActive,
      });

      setSuccess("Category status updated!");
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [categories, search]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / limit));
  const currentPage = Math.min(page, totalPages);

  const displayedCategories = filteredCategories.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  const handleReset = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-7">
      <h1 className="mb-7 text-2xl font-bold text-slate-900">
        Manage Categories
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

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2">

        {/* LEFT: CATEGORY FORM */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="mb-8 text-lg font-semibold text-slate-900">
            {editingId ? "Add / Edit Main Category" : "Add / Edit Main Category"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Main Category Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter Main category name"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Slug / URL
              </label>
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="maincategory-url"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Meta Title
              </label>
              <input
                name="metaTitle"
                value={form.metaTitle}
                onChange={handleChange}
                placeholder="SEO title"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Meta Keywords
              </label>
              <input
                name="metaKeywords"
                value={form.metaKeywords}
                onChange={handleChange}
                placeholder="keyword1, keyword2"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Meta Description
              </label>
              <textarea
                name="metaDescription"
                value={form.metaDescription}
                onChange={handleChange}
                placeholder="Enter meta description"
                rows="4"
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Main Category Image URL
              </label>
              <input
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="Paste image URL"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Sort Order
              </label>
              <input
                name="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-slate-500"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-black"
              />
              Active Category
            </label>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-[#171717] px-4 py-3 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Main Category"
                    : "Add Main Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* RIGHT: CATEGORY TABLE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="mb-8 text-lg font-semibold text-slate-900">
            Listed Main Categories
          </h2>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search..."
              className="w-full max-w-48 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-500"
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading categories...
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[570px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-700">
                      <th className="px-2 py-3">Sort</th>
                      <th className="px-2 py-3">Image</th>
                      <th className="px-2 py-3">Title</th>
                      <th className="px-2 py-3">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {displayedCategories.map((category) => (
                      <tr
                        key={category._id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-2 py-3">
                          <span className="rounded-md border border-slate-200 px-3 py-2">
                            {category.sortOrder}
                          </span>
                        </td>

                        <td className="px-2 py-3">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.title}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                              No image
                            </div>
                          )}
                        </td>

                        <td className="px-2 py-3 font-medium text-slate-900">
                          {category.title}
                        </td>

                        <td className="px-2 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleStatus(category)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs hover:bg-slate-100"
                            >
                              {category.isActive ? "Disable" : "Enable"}
                            </button>

                            <button
                              onClick={() => handleEdit(category)}
                              title="Edit"
                              className="rounded-lg bg-slate-100 px-3 py-2 hover:bg-slate-200"
                            >
                              ✎
                            </button>

                            <button
                              onClick={() => handleDelete(category._id)}
                              title="Delete"
                              className="rounded-lg bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
                            >
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {displayedCategories.length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="py-10 text-center text-slate-500"
                        >
                          No categories found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  {filteredCategories.length === 0
                    ? 0
                    : (currentPage - 1) * limit + 1}
                  {" "}to{" "}
                  {Math.min(currentPage * limit, filteredCategories.length)}
                  {" "}of {filteredCategories.length} entries
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="rounded-lg bg-black px-3 py-2 text-sm text-white">
                    {currentPage}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
