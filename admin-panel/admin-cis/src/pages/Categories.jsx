
import { useEffect, useMemo, useState } from "react";
import {
  Layers3,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Search,
  X,
  Save,
  RotateCcw,
  Image as ImageIcon,
  ArrowUpDown,
  Globe,
  Tag,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
} from "lucide-react";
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

  // Fetch categories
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

  // Search
  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [categories, search]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / limit));
  const currentPage = Math.min(page, totalPages);

  const displayedCategories = filteredCategories.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  // Statistics
  const activeCount = categories.filter((item) => item.isActive).length;
  const inactiveCount = categories.length - activeCount;

  const handleReset = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen bg-[#f8f8f7] p-4 md:p-7 space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <Layers3 size={15} />
            <span>Catalogue</span>
            <span>/</span>
            <span className="text-slate-800">Categories</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Category Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Organize your product catalogue and manage category visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCategories}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Categories"
          value={categories.length}
          icon={<Layers3 size={20} />}
          description="All created categories"
        />

        <StatCard
          title="Active Categories"
          value={activeCount}
          icon={<CheckCircle2 size={20} />}
          description="Visible to customers"
          accent="green"
        />

        <StatCard
          title="Inactive Categories"
          value={inactiveCount}
          icon={<XCircle size={20} />}
          description="Currently disabled"
          accent="red"
        />
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[0.85fr_1.5fr] gap-6 items-start">

        {/* Category Form */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
                  {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                </div>

                <h2 className="font-semibold text-slate-900">
                  {editingId ? "Edit Category" : "Create Category"}
                </h2>
              </div>

              <p className="text-xs text-slate-500 mt-2">
                {editingId
                  ? "Update category and SEO information."
                  : "Add a new main category to your catalogue."}
              </p>
            </div>

            {editingId && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                Editing
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-5">

            {/* Basic Information */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Tag size={15} className="text-amber-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Basic Information
                </h3>
              </div>

              <div className="space-y-4">
                <FormField label="Category Title">
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. CCTV Cameras"
                    required
                    className="form-control"
                  />
                </FormField>

                <FormField label="Slug / URL">
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="cctv-cameras"
                    required
                    className="form-control"
                  />
                  <p className="text-xs text-slate-400 mt-1.5">
                    Automatically generated from the category title. You can edit it.
                  </p>
                </FormField>

                <FormField label="Sort Order">
                  <div className="relative">
                    <ArrowUpDown
                      size={16}
                      className="absolute left-3 top-3.5 text-slate-400"
                    />
                    <input
                      name="sortOrder"
                      type="number"
                      value={form.sortOrder}
                      onChange={handleChange}
                      className="form-control pl-9"
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Lower numbers appear first.
                  </p>
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* SEO Information */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Globe size={15} className="text-amber-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  SEO Information
                </h3>
              </div>

              <div className="space-y-4">
                <FormField label="Meta Title">
                  <input
                    name="metaTitle"
                    value={form.metaTitle}
                    onChange={handleChange}
                    placeholder="SEO title"
                    className="form-control"
                  />
                </FormField>

                <FormField label="Meta Keywords">
                  <input
                    name="metaKeywords"
                    value={form.metaKeywords}
                    onChange={handleChange}
                    placeholder="cctv, security camera, surveillance"
                    className="form-control"
                  />
                  <p className="text-xs text-slate-400 mt-1.5">
                    Separate keywords with commas.
                  </p>
                </FormField>

                <FormField label="Meta Description">
                  <textarea
                    name="metaDescription"
                    value={form.metaDescription}
                    onChange={handleChange}
                    placeholder="Enter a short SEO description..."
                    rows={3}
                    className="form-control resize-y"
                  />
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Image */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ImageIcon size={15} className="text-amber-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category Image
                </h3>
              </div>

              <FormField label="Image URL">
                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/category.jpg"
                  className="form-control"
                />
              </FormField>

              {form.image.trim() && (
                <div className="mt-3 rounded-xl border border-slate-200 p-3">
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    Image Preview
                  </p>
                  <img
                    src={form.image}
                    alt="Category preview"
                    className="h-36 w-full rounded-lg object-cover bg-slate-100"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            {/* Status */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Active Category
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Make this category visible to customers.
                  </p>
                </div>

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
                  className="h-4 w-4 accent-amber-600"
                />
              </label>
            </div>

            {/* Buttons */}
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
                    ? "Update Category"
                    : "Create Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw size={15} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Category List */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-900">
                Listed Categories
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage category visibility and information.
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {filteredCategories.length} Categories
            </span>
          </div>

          {/* Search and Page Size */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Show</span>

              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>

              <span className="text-xs text-slate-500">entries</span>
            </div>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search categories..."
                className="w-full sm:w-64 rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw size={24} className="mx-auto animate-spin text-slate-400" />
              <p className="text-sm text-slate-500 mt-3">
                Loading categories...
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Category</th>
                      <th className="px-4 py-4 font-semibold">Sort Order</th>
                      <th className="px-4 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {displayedCategories.map((category) => (
                      <tr
                        key={category._id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                              {category.image ? (
                                <img
                                  src={category.image}
                                  alt={category.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-slate-400">
                                  <ImageIcon size={19} />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800">
                                {category.title}
                              </p>
                              <p className="text-xs text-slate-400 mt-1 truncate max-w-[200px]">
                                /{category.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                            <ArrowUpDown size={12} />
                            {category.sortOrder}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              category.isActive
                                ? "bg-green-50 text-green-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                category.isActive
                                  ? "bg-green-500"
                                  : "bg-slate-400"
                              }`}
                            />
                            {category.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(category)}
                              title={category.isActive ? "Disable category" : "Enable category"}
                              className={`rounded-lg p-2 transition ${
                                category.isActive
                                  ? "text-slate-500 hover:bg-orange-50 hover:text-orange-700"
                                  : "text-green-600 hover:bg-green-50"
                              }`}
                            >
                              {category.isActive
                                ? <XCircle size={17} />
                                : <CheckCircle2 size={17} />}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleEdit(category)}
                              title="Edit category"
                              className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 transition"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(category._id)}
                              title="Delete category"
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {displayedCategories.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-16 text-center">
                          <Search size={25} className="mx-auto text-slate-300 mb-2" />
                          <p className="font-medium text-slate-700">
                            No categories found
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Try another search term or create a category.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <span className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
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

// Statistics Card
const StatCard = ({ title, value, icon, description, accent = "slate" }) => {
  const styles = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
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

// Form Field
const FormField = ({ label, children }) => (
  <div>
    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
      {label}
    </label>
    {children}
  </div>
);
