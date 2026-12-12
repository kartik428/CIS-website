
import { useEffect, useState } from "react";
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

  return (
    <div className="space-y-6 p-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Products Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your products, categories, brands, pricing and specifications.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Product Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-800 mb-5">
          {editingId ? "Edit Product" : "Add New Product"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {/* Category and Subcategory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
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
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Subcategory
              </label>
              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                required
                disabled={!form.category}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
              >
                <option value="">Select Subcategory</option>
                {filteredSubcategories.map((subcategory) => (
                  <option key={subcategory._id} value={subcategory._id}>
                    {subcategory.title}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Brand and Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Brand
              </label>
              <select
                name="brand"
                value={form.brand}
                onChange={handleChange}
                required
                disabled={!form.subcategory}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
              >
                <option value="">Select Brand</option>
                {filteredBrands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter product price"
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

          </div>

          {/* Product Specifications */}
          <div className="rounded-xl border border-slate-200 p-5">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-800">
                  Product Specifications
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Add specifications according to the product type.
                </p>
              </div>

              <button
                type="button"
                onClick={addAttribute}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                + Add Attribute
              </button>
            </div>

            {form.attributes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                <p className="text-sm text-slate-500">
                  No specifications added yet.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Click Add Attribute to add product specifications.
                </p>
              </div>
            ) : (
              <div className="space-y-3">

                {form.attributes.map((attribute, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 md:grid-cols-[1fr_1fr_0.7fr_auto] gap-3 items-end rounded-lg bg-slate-50 p-3"
                  >

                    {/* Attribute Name */}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Attribute Name
                      </label>
                      <input
                        type="text"
                        value={attribute.name}
                        onChange={(e) =>
                          handleAttributeChange(index, "name", e.target.value)
                        }
                        placeholder="e.g. Resolution"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Attribute Value */}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Value
                      </label>
                      <input
                        type="text"
                        value={attribute.value}
                        onChange={(e) =>
                          handleAttributeChange(index, "value", e.target.value)
                        }
                        placeholder="e.g. 4MP"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Unit */}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Unit (Optional)
                      </label>
                      <input
                        type="text"
                        value={attribute.unit}
                        onChange={(e) =>
                          handleAttributeChange(index, "unit", e.target.value)
                        }
                        placeholder="e.g. mm"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeAttribute(index)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                    >
                      Remove
                    </button>

                  </div>
                ))}

              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
              required
              rows="3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product Image URL
            </label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="Enter product image URL"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <label className="text-sm text-slate-700">
              Active
            </label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId ? "Update Product" : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-slate-200 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      {/* Products Listing */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">

          <h2 className="text-lg font-semibold text-slate-800">
            All Products
          </h2>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full sm:w-64 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
          />

        </div>

        {loading ? (
          <p className="py-6 text-center text-slate-500">
            Loading products...
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="py-6 text-center text-slate-500">
            No products found.
          </p>
        ) : (
          <>

            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead className="bg-slate-50 text-sm text-slate-600">
                  <tr>
                    <th className="p-3">Image</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Subcategory</th>
                    <th className="p-3">Brand</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Specifications</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {paginatedProducts.map((product) => (
                    <tr key={product._id} className="text-sm">

                      <td className="p-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="text-slate-400">No image</span>
                        )}
                      </td>

                      <td className="p-3 font-medium text-slate-800">
                        {product.name}
                      </td>

                      <td className="p-3 text-slate-600">
                        {product.category?.title || "—"}
                      </td>

                      <td className="p-3 text-slate-600">
                        {product.subcategory?.title || "—"}
                      </td>

                      <td className="p-3 text-slate-600">
                        {product.brand?.title || "—"}
                      </td>

                      <td className="p-3 text-slate-600 whitespace-nowrap">
                        {product.price !== undefined
                          ? `₹${Number(product.price).toLocaleString("en-IN")}`
                          : "—"}
                      </td>

                      <td className="p-3 text-slate-600">
                        {product.attributes?.length || 0} attributes
                      </td>

                      <td className="p-3">
                        <button
                          onClick={() => toggleStatus(product)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            product.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">

                          <button
                            onClick={() => handleEdit(product)}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(product._id)}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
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

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-5">

              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 px-2 py-1"
                >
                  {[5, 10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <span className="text-slate-600">
                  Page {page} of {Math.max(totalPages, 1)}
                </span>

                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  onClick={() =>
                    setPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={page >= totalPages}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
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

export default Products;
