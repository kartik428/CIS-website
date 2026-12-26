import { useEffect, useState } from "react";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  X,
  Save,
  RotateCcw,
  Tag,
  FolderTree,
  IndianRupee,
  ListChecks,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Layers3,
  AlignLeft,
  Ruler,
} from "lucide-react";

import api from "../lib/api";

const initialForm = {
  name: "",
  category: "",
  subcategory: "",
  brand: "",
  price: "",
  description: "",
  image: "",
  isActive: true,
  attributes: [],
};

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all required data
  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        productRes,
        categoryRes,
        subcategoryRes,
        brandRes,
      ] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/subcategories"),
        api.get("/brands"),
      ]);

      setProducts(productRes.data.products || []);
      setCategories(categoryRes.data.categories || []);
      setSubcategories(subcategoryRes.data.subcategories || []);
      setBrands(brandRes.data.brands || []);

      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter subcategories according to selected category
  const filteredSubcategories = subcategories.filter((item) => {
    const categoryId = item.category?._id || item.category;
    return categoryId === form.category;
  });

  // Filter brands according to selected category and subcategory
  const filteredBrands = brands.filter((item) => {
    const categoryId = item.category?._id || item.category;
    const subcategoryId = item.subcategory?._id || item.subcategory;

    return (
      categoryId === form.category &&
      subcategoryId === form.subcategory
    );
  });

  // Search products
  const filteredProducts = products.filter((product) => {
    const searchValue = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(searchValue) ||
      product.category?.title?.toLowerCase().includes(searchValue) ||
      product.subcategory?.title?.toLowerCase().includes(searchValue) ||
      product.brand?.title?.toLowerCase().includes(searchValue)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / pageSize);

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, pageSize]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,

      ...(name === "category"
        ? { subcategory: "", brand: "" }
        : {}),

      ...(name === "subcategory"
        ? { brand: "" }
        : {}),
    }));
  };

  // Add custom attribute
  const addAttribute = () => {
    setForm((prev) => ({
      ...prev,
      attributes: [
        ...prev.attributes,
        {
          name: "",
          value: "",
          unit: "",
        },
      ],
    }));
  };

  // Handle attribute changes
  const handleAttributeChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      attributes: prev.attributes.map((attribute, i) =>
        i === index
          ? { ...attribute, [field]: value }
          : attribute
      ),
    }));
  };

  // Remove attribute
  const removeAttribute = (index) => {
    setForm((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index),
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Create or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const cleanedAttributes = form.attributes
        .filter(
          (attribute) =>
            attribute.name.trim() && String(attribute.value).trim()
        )
        .map((attribute) => ({
          name: attribute.name.trim(),
          value: attribute.value,
          unit: attribute.unit.trim(),
        }));

      const payload = {
        ...form,
        price: Number(form.price),
        isActive: Boolean(form.isActive),
        attributes: cleanedAttributes,
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      category: product.category?._id || product.category || "",
      subcategory:
        product.subcategory?._id || product.subcategory || "",
      brand: product.brand?._id || product.brand || "",
      price: product.price ?? "",
      description: product.description || "",
      image: product.image || "",
      isActive: product.isActive ?? true,
      attributes: (product.attributes || []).map((attribute) => ({
        name: attribute.name || "",
        value: attribute.value ?? "",
        unit: attribute.unit || "",
      })),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  // Toggle product status
  const toggleStatus = async (product) => {
    try {
      await api.put(`/products/${product._id}`, {
        isActive: !product.isActive,
      });

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const activeProducts = products.filter((item) => item.isActive).length;
  const inactiveProducts = products.length - activeProducts;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 disabled:cursor-not-allowed disabled:bg-slate-100";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-slate-600";

  const SectionHeading = ({ icon: Icon, children }) => (
    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
      <Icon size={15} className="text-amber-600" />
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {children}
      </h3>
    </div>
  );

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen space-y-6 bg-[#f8f8f7] p-4 md:p-7">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Catalogue</span>
            <span>/</span>
            <span className="text-slate-600">Products</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Products
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your product catalogue, pricing and specifications.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <XCircle size={17} />
            {error}
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="rounded-md p-1 hover:bg-red-100"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Package}
          label="Total Products"
          value={products.length}
          color="bg-slate-100 text-slate-700"
        />

        <StatCard
          icon={CheckCircle2}
          label="Active Products"
          value={activeProducts}
          color="bg-green-50 text-green-700"
        />

        <StatCard
          icon={XCircle}
          label="Inactive Products"
          value={inactiveProducts}
          color="bg-red-50 text-red-600"
        />
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[0.9fr_1.5fr]">

        {/* Product Form */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                <Package size={19} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Enter product information
                </p>
              </div>
            </div>

            {editingId && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-700">
                Editing
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5">

            {/* Basic Information */}
            <div className="space-y-4">
              <SectionHeading icon={Layers3}>
                Basic Information
              </SectionHeading>

              <div>
                <label className={labelClass}>Product Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  required
                  rows={3}
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>

            {/* Classification */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <SectionHeading icon={FolderTree}>
                Product Classification
              </SectionHeading>

              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={inputClass}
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
                <label className={labelClass}>Subcategory *</label>
                <select
                  name="subcategory"
                  value={form.subcategory}
                  onChange={handleChange}
                  required
                  disabled={!form.category}
                  className={inputClass}
                >
                  <option value="">Select Subcategory</option>
                  {filteredSubcategories.map((subcategory) => (
                    <option key={subcategory._id} value={subcategory._id}>
                      {subcategory.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Brand *</label>
                <select
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  required
                  disabled={!form.subcategory}
                  className={inputClass}
                >
                  <option value="">Select Brand</option>
                  {filteredBrands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pricing and Image */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <SectionHeading icon={IndianRupee}>
                Pricing & Media
              </SectionHeading>

              <div>
                <label className={labelClass}>Price (₹) *</label>
                <div className="relative">
                  <IndianRupee
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter product price"
                    min="0"
                    step="0.01"
                    required
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Product Image URL</label>
                <div className="relative">
                  <ImageIcon
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="Enter product image URL"
                    className={`${inputClass} pl-9`}
                  />
                </div>

                {form.image && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <img
                      src={form.image}
                      alt="Product preview"
                      className="h-14 w-14 rounded-lg border border-slate-200 bg-white object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700">
                        Image Preview
                      </p>
                      <p className="mt-1 truncate text-[11px] text-slate-400">
                        {form.image}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Specifications */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <SectionHeading icon={ListChecks}>
                  Specifications
                </SectionHeading>

                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                  {form.attributes.length} Added
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Add specifications according to product type.
                </p>

                <button
                  type="button"
                  onClick={addAttribute}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <Plus size={14} />
                  Add Attribute
                </button>
              </div>

              {form.attributes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
                    <Ruler size={19} />
                  </div>

                  <p className="text-sm font-medium text-slate-600">
                    No specifications added
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Click Add Attribute to add product specifications.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {form.attributes.map((attribute, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Attribute {index + 1}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeAttribute(index)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>
                            Attribute Name
                          </label>
                          <input
                            type="text"
                            value={attribute.name}
                            onChange={(e) =>
                              handleAttributeChange(
                                index,
                                "name",
                                e.target.value
                              )
                            }
                            placeholder="e.g. Resolution"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Value</label>
                          <input
                            type="text"
                            value={attribute.value}
                            onChange={(e) =>
                              handleAttributeChange(
                                index,
                                "value",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 4MP"
                            className={inputClass}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className={labelClass}>
                            Unit (Optional)
                          </label>
                          <input
                            type="text"
                            value={attribute.unit}
                            onChange={(e) =>
                              handleAttributeChange(
                                index,
                                "unit",
                                e.target.value
                              )
                            }
                            placeholder="e.g. mm"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-50 p-2 text-green-700">
                  <CheckCircle2 size={17} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Product Status
                  </p>
                  <p className="text-xs text-slate-400">
                    Make this product visible to customers.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-green-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Save size={16} />
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <RotateCcw size={15} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Products Listing */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* List Header */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Listed Products
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Manage your existing products
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {filteredProducts.length} Products
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-amber-400"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw
                size={23}
                className="mx-auto animate-spin text-amber-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading products...
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Package size={22} />
              </div>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                No products found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try changing your search or add a new product.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Subcategory</th>
                      <th className="px-4 py-3">Brand</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Specifications</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="text-xs transition hover:bg-slate-50/70"
                      >
                        {/* Product */}
                        <td className="px-4 py-3">
                          <div className="flex min-w-[170px] items-center gap-3">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                <ImageIcon size={17} />
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="max-w-[180px] truncate font-semibold text-slate-800">
                                {product.name}
                              </p>
                              <p className="mt-1 max-w-[180px] truncate text-[10px] text-slate-400">
                                {product.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {product.category?.title || "—"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {product.subcategory?.title || "—"}
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-slate-600">
                            <Tag size={12} className="text-slate-400" />
                            {product.brand?.title || "—"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800">
                          {product.price !== undefined
                            ? formatCurrency(product.price)
                            : "—"}
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600">
                            <ListChecks size={12} />
                            {product.attributes?.length || 0} Attributes
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleStatus(product)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold transition ${
                              product.isActive
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "bg-red-50 text-red-600 hover:bg-red-100"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.isActive
                                  ? "bg-green-600"
                                  : "bg-red-500"
                              }`}
                            />
                            {product.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEdit(product)}
                              title="Edit product"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(product._id)}
                              title="Delete product"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-700">
                    {filteredProducts.length === 0
                      ? 0
                      : (page - 1) * pageSize + 1}
                  </span>
                  {" - "}
                  <span className="font-semibold text-slate-700">
                    {Math.min(page * pageSize, filteredProducts.length)}
                  </span>
                  {" of "}
                  <span className="font-semibold text-slate-700">
                    {filteredProducts.length}
                  </span>
                  {" products"}
                </p>

                <div className="flex items-center gap-2">
                  <span className="mr-2 text-xs text-slate-500">
                    Page {page} of {Math.max(totalPages, 1)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={page === 1}
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  <span className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white">
                    {page}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={page >= totalPages}
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;