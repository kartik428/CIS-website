
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  Package,
  Loader2,
  Camera,
  RefreshCw,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function SubCategories() {
  const navigate = useNavigate();
  const { category: categorySlug } = useParams();

  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories and subcategories
  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoryResponse, subcategoryResponse] =
        await Promise.all([
          axios.get(`${API_URL}/categories`),
          axios.get(`${API_URL}/subcategories`),
        ]);

      const categoryData =
        categoryResponse.data.categories || [];

      const selectedCategory = categoryData.find(
        (item) =>
          item.slug?.trim().toLowerCase() ===
          categorySlug?.trim().toLowerCase()
      );

      if (!selectedCategory) {
        setCategory(null);
        setSubcategories([]);
        setError("Category not found.");
        return;
      }

      setCategory(selectedCategory);

      const subcategoryData =
        subcategoryResponse.data.subcategories || [];

      const filteredSubcategories = subcategoryData
        .filter(
          (subcategory) =>
            subcategory.isActive &&
            subcategory.category?.slug === selectedCategory.slug
        )
        .sort(
          (a, b) =>
            (a.sortOrder || 0) - (b.sortOrder || 0)
        );

      setSubcategories(filteredSubcategories);
    } catch (err) {
      console.error("Subcategory fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load subcategories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, [categorySlug]);

  // Fetch products belonging to selected subcategory
  const handleSubcategoryClick = async (subcategory) => {
    try {
      setProductsLoading(true);
      setError("");
      setProducts([]);
      setSelectedSubcategory(subcategory);

      const response = await axios.get(
        `${API_URL}/products`
      );

      const productData = response.data.products || [];

      const filteredProducts = productData.filter((product) => {
        const productSubcategoryId =
          typeof product.subcategory === "object"
            ? product.subcategory?._id
            : product.subcategory;

        return (
          productSubcategoryId?.toString() ===
            subcategory._id.toString() &&
          product.isActive
        );
      });

      setProducts(filteredProducts);
    } catch (err) {
      console.error("Product fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load products."
      );
    } finally {
      setProductsLoading(false);
    }
  };

  // Back to subcategories
  const handleBackToSubcategories = () => {
    setSelectedSubcategory(null);
    setProducts([]);
    setError("");
  };

  // Navigate using actual Product ID
  const handleProductClick = (product) => {
    navigate(
      `/custom-booking/${categorySlug}/${product._id}`
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <button
          onClick={
            selectedSubcategory
              ? handleBackToSubcategories
              : () => navigate("/custom-booking")
          }
          className="mb-8 flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          {selectedSubcategory
            ? "Back to Subcategories"
            : "Back to Categories"}
        </button>

        {/* Page Heading */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Build Your CCTV Package
          </h1>

          <p className="mt-3 text-slate-500">
            Select the materials you need and request a customized quotation.
          </p>

          {category && (
            <p className="mt-2 text-sm font-medium text-blue-600">
              {category.title}
            </p>
          )}

          {selectedSubcategory && (
            <p className="mt-2 text-sm font-medium text-blue-600">
              {selectedSubcategory.title}
            </p>
          )}
        </div>

        {/* Initial Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={
                selectedSubcategory
                  ? () => handleSubcategoryClick(selectedSubcategory)
                  : fetchSubcategories
              }
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Subcategory Cards */}
        {!loading &&
          !error &&
          !selectedSubcategory &&
          subcategories.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {subcategories.map((subcategory) => (
                <div
                  key={subcategory._id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-48 overflow-hidden">
                    {subcategory.image ? (
                      <img
                        src={subcategory.image}
                        alt={subcategory.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-slate-100">
                        <Camera
                          size={55}
                          className="text-slate-400"
                        />
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-lg bg-white text-blue-600 shadow-md">
                      <Package size={24} />
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {subcategory.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {subcategory.description ||
                        "Explore our CCTV products and materials."}
                    </p>

                    <button
                      onClick={() =>
                        handleSubcategoryClick(subcategory)
                      }
                      className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      View More →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* No Subcategories */}
        {!loading &&
          !error &&
          !selectedSubcategory &&
          subcategories.length === 0 && (
            <div className="py-16 text-center">
              <Package
                size={40}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="text-slate-500">
                No subcategories available right now.
              </p>
            </div>
          )}

        {/* Products Loading */}
        {selectedSubcategory && productsLoading && (
          <div className="flex justify-center py-20">
            <Loader2
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        )}

        {/* Products */}
        {selectedSubcategory &&
          !productsLoading &&
          !error &&
          products.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-48 overflow-hidden">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-slate-100">
                        <Camera
                          size={55}
                          className="text-slate-400"
                        />
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-lg bg-white text-blue-600 shadow-md">
                      <Package size={24} />
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {product.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {product.description ||
                        "Explore product details and specifications."}
                    </p>

                    <p className="mt-3 text-lg font-bold text-blue-600">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>

                    <button
                      onClick={() => handleProductClick(product)}
                      className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      View Product →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* No Products */}
        {selectedSubcategory &&
          !productsLoading &&
          !error &&
          products.length === 0 && (
            <div className="py-16 text-center">
              <Package
                size={40}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="text-slate-500">
                No products available in this subcategory.
              </p>
            </div>
          )}

      </div>
    </div>
  );
}

export default SubCategories;
